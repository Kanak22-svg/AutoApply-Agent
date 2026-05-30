import uuid
from datetime import datetime
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import joinedload
from fastapi import HTTPException, status
from app.models.application import Application, ApplicationStatus
from app.models.job import Job
from app.models.user import User


async def create_application(
    db: AsyncSession,
    user: User,
    job_id: uuid.UUID,
    resume_version_id: Optional[uuid.UUID] = None,
    cover_letter: Optional[str] = None,
    notes: Optional[str] = None,
    app_status: str = "discovered",
) -> Application:
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    result = await db.execute(
        select(Application).where(
            Application.user_id == user.id,
            Application.job_id == job_id,
        )
    )
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Application already exists for this job",
        )

    try:
        status_enum = ApplicationStatus(app_status)
    except ValueError:
        status_enum = ApplicationStatus.discovered

    application = Application(
        id=uuid.uuid4(),
        user_id=user.id,
        job_id=job_id,
        status=status_enum,
        resume_version_id=resume_version_id,
        cover_letter=cover_letter,
        notes=notes,
    )
    db.add(application)
    await db.flush()

    # Re-fetch with job relationship eagerly loaded
    from sqlalchemy.orm import joinedload
    result = await db.execute(
        select(Application)
        .options(joinedload(Application.job))
        .where(Application.id == application.id)
    )
    return result.scalar_one()


async def list_applications(
    db: AsyncSession,
    user: User,
    status_filter: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
) -> tuple:
    query = select(Application).where(Application.user_id == user.id)
    count_query = select(func.count(Application.id)).where(Application.user_id == user.id)

    if status_filter:
        try:
            status_enum = ApplicationStatus(status_filter)
            query = query.where(Application.status == status_enum)
            count_query = count_query.where(Application.status == status_enum)
        except ValueError:
            pass

    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    query = (
        query
        .options(joinedload(Application.job))
        .order_by(Application.updated_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    result = await db.execute(query)
    applications = list(result.scalars().unique().all())

    return applications, total


async def update_application_status(
    db: AsyncSession,
    user: User,
    application_id: uuid.UUID,
    new_status: str,
    notes: Optional[str] = None,
) -> Application:
    result = await db.execute(
        select(Application).where(
            Application.id == application_id,
            Application.user_id == user.id,
        )
    )
    application = result.scalar_one_or_none()
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    try:
        status_enum = ApplicationStatus(new_status)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status: {new_status}. Valid statuses: {[s.value for s in ApplicationStatus]}",
        )

    application.status = status_enum
    if notes is not None:
        application.notes = notes
    if status_enum == ApplicationStatus.applied and not application.applied_at:
        application.applied_at = datetime.utcnow()

    await db.flush()

    # Re-fetch with job relationship eagerly loaded to avoid MissingGreenlet
    result = await db.execute(
        select(Application)
        .options(joinedload(Application.job))
        .where(Application.id == application_id)
    )
    return result.scalar_one()
