import uuid
import logging
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.models.job import Job
from app.models.job_match import JobMatch, Recommendation
from app.models.resume import Resume
from app.models.user import User
from app.services.ai_service import AIService
from app.services.resume_service import get_default_resume

logger = logging.getLogger(__name__)


async def match_job(
    db: AsyncSession,
    user: User,
    job_id: uuid.UUID,
    resume_id: Optional[uuid.UUID] = None,
) -> JobMatch:
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    if resume_id:
        result = await db.execute(
            select(Resume).where(Resume.id == resume_id, Resume.user_id == user.id)
        )
        resume = result.scalar_one_or_none()
    else:
        resume = await get_default_resume(db, user)

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No resume found. Please upload a resume first.",
        )

    if not resume.structured_json:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Resume has not been parsed yet.",
        )

    ai = AIService()
    analysis = await ai.analyze_job_match(
        resume_data=resume.structured_json,
        job_description=job.description or "",
        job_title=job.title,
    )

    recommendation_str = analysis.get("recommendation", "low_match")
    try:
        recommendation = Recommendation(recommendation_str)
    except ValueError:
        recommendation = Recommendation.low_match

    match = JobMatch(
        id=uuid.uuid4(),
        user_id=user.id,
        job_id=job.id,
        resume_id=resume.id,
        match_score=float(analysis.get("match_score", 0)),
        matching_skills=analysis.get("matching_skills", []),
        missing_skills=analysis.get("missing_skills", []),
        ai_summary=analysis.get("summary", ""),
        recommendation=recommendation,
    )
    db.add(match)
    await db.flush()
    await db.refresh(match)
    return match


async def list_matches(db: AsyncSession, user: User) -> list[JobMatch]:
    result = await db.execute(
        select(JobMatch)
        .where(JobMatch.user_id == user.id)
        .order_by(JobMatch.match_score.desc())
    )
    return list(result.scalars().all())


async def get_match(db: AsyncSession, user: User, match_id: uuid.UUID) -> JobMatch:
    result = await db.execute(
        select(JobMatch).where(JobMatch.id == match_id, JobMatch.user_id == user.id)
    )
    match = result.scalar_one_or_none()
    if not match:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Match not found")
    return match
