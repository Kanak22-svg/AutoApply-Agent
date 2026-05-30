import json
import logging
from anthropic import AsyncAnthropic
from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


class AIService:
    def __init__(self):
        self.client = AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.model = settings.AI_MODEL

    async def raw_completion(self, prompt: str, max_tokens: int = 4096) -> str:
        response = await self.client.messages.create(
            model=self.model,
            max_tokens=max_tokens,
            messages=[{"role": "user", "content": prompt}],
        )
        return response.content[0].text

    async def analyze_job_match(self, resume_data: dict, job_description: str, job_title: str) -> dict:
        prompt = f"""You are an expert career advisor and ATS specialist. Analyze the match between this candidate's resume and the job posting.

RESUME DATA:
{json.dumps(resume_data, indent=2)}

JOB TITLE: {job_title}

JOB DESCRIPTION:
{job_description}

Provide your analysis as a JSON object with these exact keys:
- "match_score": float between 0 and 100
- "matching_skills": list of skills from the resume that match the job requirements
- "missing_skills": list of skills required by the job that are missing from the resume
- "summary": string with a 2-3 sentence summary of the match quality
- "recommendation": one of "strong_match", "medium_match", or "low_match"
  - strong_match: score >= 75
  - medium_match: score >= 50 and < 75
  - low_match: score < 50

Return ONLY valid JSON, no other text."""

        response = await self.raw_completion(prompt)
        try:
            cleaned = response.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            return json.loads(cleaned.strip())
        except json.JSONDecodeError:
            logger.error("Failed to parse match analysis response")
            return {
                "match_score": 0.0,
                "matching_skills": [],
                "missing_skills": [],
                "summary": "Analysis could not be completed.",
                "recommendation": "low_match",
            }

    async def tailor_resume(self, resume_data: dict, job_description: str, job_title: str) -> dict:
        prompt = f"""You are an expert resume writer and ATS optimization specialist. Tailor the following resume for the specific job posting.

ORIGINAL RESUME DATA:
{json.dumps(resume_data, indent=2)}

TARGET JOB TITLE: {job_title}

JOB DESCRIPTION:
{job_description}

Create a tailored version of the resume that:
1. Reorders and emphasizes relevant experience
2. Incorporates keywords from the job description naturally
3. Adjusts the professional summary to target this specific role
4. Highlights matching skills prominently
5. Keeps all information truthful - do not fabricate experience

Return a JSON object with the same structure as the input resume data, but with tailored content:
- "name": same as original
- "email": same as original
- "phone": same as original
- "summary": tailored professional summary
- "skills": reordered list with most relevant skills first
- "experience": list of experience objects with tailored descriptions and bullets
- "education": same as original
- "projects": reordered with most relevant first, tailored descriptions
- "certifications": same as original
- "keywords": updated list of ATS-optimized keywords for this job

Return ONLY valid JSON, no other text."""

        response = await self.raw_completion(prompt, max_tokens=8192)
        try:
            cleaned = response.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            return json.loads(cleaned.strip())
        except json.JSONDecodeError:
            logger.error("Failed to parse tailored resume response")
            return resume_data

    async def generate_cover_letter(self, resume_data: dict, job_description: str, job_title: str, company: str) -> str:
        prompt = f"""You are an expert cover letter writer. Write a compelling, professional cover letter for the following job application.

CANDIDATE RESUME:
{json.dumps(resume_data, indent=2)}

JOB TITLE: {job_title}
COMPANY: {company}

JOB DESCRIPTION:
{job_description}

Guidelines:
- Keep it concise (3-4 paragraphs)
- Open with a strong hook showing genuine interest
- Highlight 2-3 most relevant experiences/skills that match the role
- Show knowledge of the company and role
- End with a confident call to action
- Professional but personable tone
- Do not use generic filler phrases

Return ONLY the cover letter text, no additional commentary."""

        return await self.raw_completion(prompt)

    async def answer_question(self, question: str, resume_data: dict, job_context: str = "") -> str:
        context = f"""CANDIDATE RESUME:
{json.dumps(resume_data, indent=2)}"""
        if job_context:
            context += f"""

JOB CONTEXT:
{job_context}"""

        prompt = f"""{context}

Based on the candidate's background, answer the following application question professionally and authentically.
Keep the answer concise but thorough. Use specific examples from the resume where relevant.
Do not fabricate information not present in the resume.

QUESTION: {question}

Provide ONLY the answer, no additional commentary."""

        return await self.raw_completion(prompt)
