import uuid
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


class JobResponse(BaseModel):
    id: uuid.UUID
    source: str
    title: str
    company: str
    location: Optional[str] = None
    description: Optional[str] = None
    apply_url: str
    posted_date: Optional[datetime] = None
    job_type: Optional[str] = None
    skills_required: Optional[List[str]] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class JobSearchRequest(BaseModel):
    query: Optional[str] = None
    location: Optional[str] = None
    job_type: Optional[str] = None
    limit: int = 25


class JobListResponse(BaseModel):
    jobs: List[JobResponse]
    total: int
    page: int
    page_size: int
