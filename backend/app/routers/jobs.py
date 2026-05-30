import uuid
import logging
from typing import Optional, List
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from app.database import get_db
from app.models.user import User
from app.schemas.job import JobResponse, JobSearchRequest, JobListResponse
from app.schemas.application import ApplicationResponse
from app.services.job_service import search_and_store_jobs, list_jobs, get_job, shortlist_job
from app.utils.security import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/jobs", tags=["Jobs"])


class JobSearchFromPreferences(BaseModel):
    target_roles: Optional[List[str]] = None
    locations: Optional[List[str]] = None
    remote_preference: Optional[str] = None
    min_salary: Optional[int] = None
    experience_level: Optional[str] = None
    preferred_companies: Optional[List[str]] = None
    excluded_companies: Optional[List[str]] = None
    query: Optional[str] = None
    location: Optional[str] = None
    job_type: Optional[str] = None
    limit: int = 25


@router.post("/search", response_model=List[JobResponse])
async def search_jobs(
    search: JobSearchFromPreferences,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Build query from preferences or direct query
    query = search.query
    if not query and search.target_roles:
        query = ", ".join(search.target_roles[:3])

    location = search.location
    if not location and search.locations:
        location = search.locations[0]

    if not query:
        raise HTTPException(status_code=400, detail="Please provide target roles or a search query.")

    try:
        jobs = await search_and_store_jobs(
            db,
            query=query,
            location=location,
            job_type=search.job_type or search.remote_preference,
            limit=search.limit,
        )
        return jobs
    except Exception as e:
        logger.error(f"Job search failed: {e}")
        raise HTTPException(status_code=500, detail=f"Job search failed: {str(e)}")


@router.get("", response_model=JobListResponse)
async def list_all_jobs(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    title: Optional[str] = None,
    company: Optional[str] = None,
    location: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    jobs, total = await list_jobs(db, page, page_size, title, company, location)
    return JobListResponse(jobs=jobs, total=total, page=page, page_size=page_size)


@router.get("/{job_id}", response_model=JobResponse)
async def get_one_job(
    job_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await get_job(db, job_id)


@router.post("/{job_id}/shortlist", response_model=ApplicationResponse)
async def shortlist(
    job_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await shortlist_job(db, current_user, job_id)
