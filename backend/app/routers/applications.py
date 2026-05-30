import uuid
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.user import User
from app.schemas.application import (
    ApplicationCreate,
    ApplicationStatusUpdate,
    ApplicationResponse,
    ApplicationListResponse,
)
from app.services.application_service import (
    create_application,
    list_applications,
    update_application_status,
)
from app.utils.security import get_current_user

router = APIRouter(prefix="/applications", tags=["Applications"])


@router.post("", response_model=ApplicationResponse, status_code=201)
async def create(
    data: ApplicationCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    application = await create_application(
        db,
        current_user,
        job_id=data.job_id,
        resume_version_id=data.resume_version_id,
        cover_letter=data.cover_letter,
        notes=data.notes,
        app_status=data.status,
    )
    return application


@router.get("", response_model=ApplicationListResponse)
async def list_all(
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    applications, total = await list_applications(db, current_user, status, page, page_size)
    return ApplicationListResponse(applications=applications, total=total)


@router.put("/{application_id}/status", response_model=ApplicationResponse)
async def update_status(
    application_id: uuid.UUID,
    data: ApplicationStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await update_application_status(
        db, current_user, application_id, data.status, data.notes
    )
