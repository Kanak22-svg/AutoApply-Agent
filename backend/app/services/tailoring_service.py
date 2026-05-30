import uuid
import os
import logging
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.models.job import Job
from app.models.resume import Resume
from app.models.tailored_resume import TailoredResume
from app.models.user import User
from app.services.ai_service import AIService
from app.services.resume_service import get_default_resume
from app.utils.file_utils import generate_pdf_from_content
from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


async def tailor_resume_for_job(
    db: AsyncSession,
    user: User,
    job_id: uuid.UUID,
    resume_id: Optional[uuid.UUID] = None,
) -> TailoredResume:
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
    tailored_content = await ai.tailor_resume(
        resume_data=resume.structured_json,
        job_description=job.description or "",
        job_title=job.title,
    )

    pdf_bytes = generate_pdf_from_content(tailored_content)
    tailored_dir = os.path.join(settings.UPLOAD_DIR, "tailored")
    os.makedirs(tailored_dir, exist_ok=True)
    file_name = f"tailored_{uuid.uuid4().hex}.pdf"
    file_path = os.path.join(tailored_dir, file_name)
    with open(file_path, "wb") as f:
        f.write(pdf_bytes)

    tailored = TailoredResume(
        id=uuid.uuid4(),
        user_id=user.id,
        job_id=job.id,
        resume_id=resume.id,
        tailored_content=tailored_content,
        file_url=file_path,
    )
    db.add(tailored)
    await db.flush()
    await db.refresh(tailored)
    return tailored


async def get_tailored_resume(
    db: AsyncSession,
    user: User,
    tailored_id: uuid.UUID,
) -> TailoredResume:
    result = await db.execute(
        select(TailoredResume).where(
            TailoredResume.id == tailored_id,
            TailoredResume.user_id == user.id,
        )
    )
    tailored = result.scalar_one_or_none()
    if not tailored:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tailored resume not found")
    return tailored
