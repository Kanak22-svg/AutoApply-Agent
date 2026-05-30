import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.user import User
from app.models.job_preference import JobPreference, RemotePreference
from app.schemas.job_preference import JobPreferenceCreate, JobPreferenceUpdate, JobPreferenceResponse
from app.utils.security import get_current_user

router = APIRouter(prefix="/preferences", tags=["Preferences"])


@router.post("", response_model=JobPreferenceResponse, status_code=201)
async def create_or_update_preferences(
    data: JobPreferenceCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(JobPreference).where(JobPreference.user_id == current_user.id)
    )
    existing = result.scalar_one_or_none()

    remote_pref = None
    if data.remote_preference:
        try:
            remote_pref = RemotePreference(data.remote_preference)
        except ValueError:
            remote_pref = None

    if existing:
        if data.target_roles is not None:
            existing.target_roles = data.target_roles
        if data.locations is not None:
            existing.locations = data.locations
        if remote_pref is not None:
            existing.remote_preference = remote_pref
        if data.min_salary is not None:
            existing.min_salary = data.min_salary
        if data.experience_level is not None:
            existing.experience_level = data.experience_level
        if data.preferred_companies is not None:
            existing.preferred_companies = data.preferred_companies
        if data.excluded_companies is not None:
            existing.excluded_companies = data.excluded_companies
        await db.flush()
        await db.refresh(existing)
        return existing

    pref = JobPreference(
        id=uuid.uuid4(),
        user_id=current_user.id,
        target_roles=data.target_roles,
        locations=data.locations,
        remote_preference=remote_pref,
        min_salary=data.min_salary,
        experience_level=data.experience_level,
        preferred_companies=data.preferred_companies,
        excluded_companies=data.excluded_companies,
    )
    db.add(pref)
    await db.flush()
    await db.refresh(pref)
    return pref


@router.get("", response_model=JobPreferenceResponse)
async def get_preferences(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(JobPreference).where(JobPreference.user_id == current_user.id)
    )
    pref = result.scalar_one_or_none()
    if not pref:
        # Return empty defaults instead of 404
        return JobPreferenceResponse(
            id=uuid.uuid4(),
            user_id=current_user.id,
            target_roles=[],
            locations=[],
            remote_preference="any",
            min_salary=None,
            experience_level="mid",
            preferred_companies=[],
            excluded_companies=[],
            created_at=datetime.utcnow(),
        )
    return pref


@router.put("", response_model=JobPreferenceResponse)
async def update_preferences(
    data: JobPreferenceUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(JobPreference).where(JobPreference.user_id == current_user.id)
    )
    pref = result.scalar_one_or_none()
    if not pref:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No preferences found")

    if data.target_roles is not None:
        pref.target_roles = data.target_roles
    if data.locations is not None:
        pref.locations = data.locations
    if data.remote_preference is not None:
        try:
            pref.remote_preference = RemotePreference(data.remote_preference)
        except ValueError:
            pass
    if data.min_salary is not None:
        pref.min_salary = data.min_salary
    if data.experience_level is not None:
        pref.experience_level = data.experience_level
    if data.preferred_companies is not None:
        pref.preferred_companies = data.preferred_companies
    if data.excluded_companies is not None:
        pref.excluded_companies = data.excluded_companies

    await db.flush()
    await db.refresh(pref)
    return pref
