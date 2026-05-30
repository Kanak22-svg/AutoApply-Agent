import uuid
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from app.schemas.job import JobResponse


class JobMatchResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    job_id: uuid.UUID
    resume_id: uuid.UUID
    match_score: float
    matching_skills: Optional[List[str]] = None
    missing_skills: Optional[List[str]] = None
    ai_summary: Optional[str] = None
    recommendation: Optional[str] = None
    created_at: datetime
    job: Optional[JobResponse] = None

    model_config = {"from_attributes": True}


class MatchListResponse(BaseModel):
    matches: List[JobMatchResponse]
    total: int
