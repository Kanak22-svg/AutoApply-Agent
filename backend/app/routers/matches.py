import uuid
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.user import User
from app.schemas.job_match import JobMatchResponse, MatchListResponse
from app.services.matching_service import match_job, list_matches, get_match
from app.utils.security import get_current_user

router = APIRouter(tags=["Matches"])


@router.post("/jobs/{job_id}/match", response_model=JobMatchResponse)
async def run_match(
    job_id: uuid.UUID,
    resume_id: Optional[uuid.UUID] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    match = await match_job(db, current_user, job_id, resume_id)
    return match


@router.get("/matches", response_model=MatchListResponse)
async def list_all_matches(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    matches = await list_matches(db, current_user)
    return MatchListResponse(matches=matches, total=len(matches))


@router.get("/matches/{match_id}", response_model=JobMatchResponse)
async def get_one_match(
    match_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await get_match(db, current_user, match_id)
