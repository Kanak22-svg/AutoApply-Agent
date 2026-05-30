import uuid
from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.user import User
from app.schemas.resume import ResumeResponse, ResumeUpdate, ResumeListResponse
from app.services.resume_service import (
    upload_resume,
    list_resumes,
    get_resume,
    update_resume,
    delete_resume,
)
from app.utils.security import get_current_user

router = APIRouter(prefix="/resumes", tags=["Resumes"])


@router.post("/upload", response_model=ResumeResponse, status_code=201)
async def upload(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = await upload_resume(db, current_user, file)
    return resume


@router.get("", response_model=ResumeListResponse)
async def list_all(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resumes = await list_resumes(db, current_user)
    return ResumeListResponse(resumes=resumes, total=len(resumes))


@router.get("/{resume_id}", response_model=ResumeResponse)
async def get_one(
    resume_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await get_resume(db, current_user, resume_id)


@router.put("/{resume_id}", response_model=ResumeResponse)
async def update_one(
    resume_id: uuid.UUID,
    data: ResumeUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await update_resume(db, current_user, resume_id, data)


@router.delete("/{resume_id}", status_code=204)
async def delete_one(
    resume_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await delete_resume(db, current_user, resume_id)
