import uuid
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


class JobPreferenceCreate(BaseModel):
    target_roles: Optional[List[str]] = None
    locations: Optional[List[str]] = None
    remote_preference: Optional[str] = None
    min_salary: Optional[int] = None
    experience_level: Optional[str] = None
    preferred_companies: Optional[List[str]] = None
    excluded_companies: Optional[List[str]] = None


class JobPreferenceUpdate(BaseModel):
    target_roles: Optional[List[str]] = None
    locations: Optional[List[str]] = None
    remote_preference: Optional[str] = None
    min_salary: Optional[int] = None
    experience_level: Optional[str] = None
    preferred_companies: Optional[List[str]] = None
    excluded_companies: Optional[List[str]] = None


class JobPreferenceResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    target_roles: Optional[List[str]] = None
    locations: Optional[List[str]] = None
    remote_preference: Optional[str] = None
    min_salary: Optional[int] = None
    experience_level: Optional[str] = None
    preferred_companies: Optional[List[str]] = None
    excluded_companies: Optional[List[str]] = None
    created_at: datetime

    model_config = {"from_attributes": True}
