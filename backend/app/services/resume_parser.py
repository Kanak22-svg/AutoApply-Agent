import json
import logging
import re
from app.config import get_settings
from app.services.ai_service import AIService

logger = logging.getLogger(__name__)


def parse_pdf(file_path: str) -> str:
    import fitz

    doc = fitz.open(file_path)
    text_parts = []
    for page in doc:
        text_parts.append(page.get_text())
    doc.close()
    return "\n".join(text_parts).strip()


def parse_docx(file_path: str) -> str:
    from docx import Document

    doc = Document(file_path)
    text_parts = []
    for paragraph in doc.paragraphs:
        if paragraph.text.strip():
            text_parts.append(paragraph.text)
    for table in doc.tables:
        for row in table.rows:
            row_text = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if row_text:
                text_parts.append(" | ".join(row_text))
    return "\n".join(text_parts).strip()


def parse_resume_file(file_path: str) -> str:
    lower_path = file_path.lower()
    try:
        if lower_path.endswith(".pdf"):
            return parse_pdf(file_path)
        elif lower_path.endswith(".docx"):
            return parse_docx(file_path)
        else:
            raise ValueError(f"Unsupported file format: {file_path}")
    except Exception as e:
        logger.error(f"Failed to parse file {file_path}: {e}")
        # Try reading as plain text as fallback
        try:
            with open(file_path, "r", errors="ignore") as f:
                return f.read().strip()
        except Exception:
            return ""


def _basic_extract(raw_text: str) -> dict:
    """Extract basic structured data from resume text without AI."""
    import re

    lines = [l.strip() for l in raw_text.split("\n") if l.strip()]
    name = lines[0] if lines else ""

    email_match = re.search(r'[\w.+-]+@[\w-]+\.[\w.-]+', raw_text)
    email = email_match.group(0) if email_match else None

    phone_match = re.search(r'[\+]?[\d\s\-\(\)]{7,15}', raw_text)
    phone = phone_match.group(0).strip() if phone_match else None

    skill_keywords = []
    in_skills = False
    for line in lines:
        lower = line.lower()
        if any(kw in lower for kw in ["skill", "technologies", "tech stack", "proficienc"]):
            in_skills = True
            parts = re.split(r'[:|]', line, maxsplit=1)
            if len(parts) > 1:
                skill_keywords.extend([s.strip() for s in re.split(r'[,;•·]', parts[1]) if s.strip()])
            continue
        if in_skills:
            if any(kw in lower for kw in ["experience", "education", "project", "certif", "award"]):
                in_skills = False
            else:
                skill_keywords.extend([s.strip() for s in re.split(r'[,;•·|]', line) if s.strip()])

    return {
        "name": name,
        "email": email,
        "phone": phone,
        "summary": "",
        "skills": skill_keywords if skill_keywords else [],
        "experience": [],
        "education": [],
        "projects": [],
        "certifications": [],
        "keywords": skill_keywords[:20] if skill_keywords else [],
        "raw_text": raw_text,
    }


async def extract_structured_data(raw_text: str) -> dict:
    settings = get_settings()
    if not settings.ANTHROPIC_API_KEY:
        logger.info("No ANTHROPIC_API_KEY set, using basic resume extraction")
        return _basic_extract(raw_text)

    try:
        ai = AIService()
        prompt = f"""Analyze the following resume text and extract structured data.
Return a JSON object with exactly these keys:
- "name": string (full name)
- "email": string or null
- "phone": string or null
- "summary": string (professional summary, create one if not present)
- "skills": list of strings (all technical and soft skills)
- "experience": list of objects, each with "title", "company", "dates", "description", "bullets" (list of strings)
- "education": list of objects, each with "degree", "school", "dates", "gpa" (string or null)
- "projects": list of objects, each with "name", "description", "technologies" (list of strings)
- "certifications": list of strings
- "keywords": list of strings (important keywords for ATS matching)

Return ONLY valid JSON, no other text.

Resume text:
{raw_text}"""

        response = await ai.raw_completion(prompt)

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
            logger.error("Failed to parse AI response as JSON, falling back to basic extraction")
            return _basic_extract(raw_text)
    except Exception as e:
        logger.error(f"AI extraction failed: {e}, falling back to basic extraction")
        return _basic_extract(raw_text)
