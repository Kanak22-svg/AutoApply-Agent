import uuid
from typing import Optional
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.user import User
from app.schemas.tailored_resume import TailoredResumeResponse, TailorResumeRequest
from app.services.tailoring_service import tailor_resume_for_job, get_tailored_resume
from app.utils.security import get_current_user

router = APIRouter(tags=["Tailoring"])


@router.post("/jobs/{job_id}/tailor-resume", response_model=TailoredResumeResponse, status_code=201)
async def tailor_resume(
    job_id: uuid.UUID,
    data: Optional[TailorResumeRequest] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume_id = data.resume_id if data else None
    tailored = await tailor_resume_for_job(db, current_user, job_id, resume_id)
    return tailored


@router.get("/tailored-resumes/{tailored_id}", response_model=TailoredResumeResponse)
async def get_tailored(
    tailored_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await get_tailored_resume(db, current_user, tailored_id)
