import uuid
from datetime import datetime
from typing import Any, Optional, Dict
from pydantic import BaseModel


class TailoredResumeResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    job_id: uuid.UUID
    resume_id: uuid.UUID
    tailored_content: Optional[Dict[str, Any]] = None
    file_url: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class TailorResumeRequest(BaseModel):
    resume_id: Optional[uuid.UUID] = None
