import uuid
from datetime import datetime
from typing import Any, Optional, List, Dict
from pydantic import BaseModel


class ResumeResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    file_url: str
    parsed_text: Optional[str] = None
    structured_json: Optional[Dict[str, Any]] = None
    is_default: bool = False
    created_at: datetime

    model_config = {"from_attributes": True}


class ResumeUpdate(BaseModel):
    structured_json: Optional[Dict[str, Any]] = None
    is_default: Optional[bool] = None


class ResumeListResponse(BaseModel):
    resumes: List[ResumeResponse]
    total: int
