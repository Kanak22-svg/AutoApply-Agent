import uuid
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from app.schemas.job import JobResponse


class ApplicationCreate(BaseModel):
    job_id: uuid.UUID
    resume_version_id: Optional[uuid.UUID] = None
    cover_letter: Optional[str] = None
    notes: Optional[str] = None
    status: str = "discovered"


class ApplicationStatusUpdate(BaseModel):
    status: str
    notes: Optional[str] = None


class ApplicationResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    job_id: uuid.UUID
    status: str
    applied_at: Optional[datetime] = None
    resume_version_id: Optional[uuid.UUID] = None
    cover_letter: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    job: Optional[JobResponse] = None

    model_config = {"from_attributes": True}


class ApplicationListResponse(BaseModel):
    applications: List[ApplicationResponse]
    total: int
