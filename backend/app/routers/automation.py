import uuid
from typing import Optional
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from app.database import get_db
from app.models.user import User
from app.services.automation_service import start_apply_assist, get_automation_run
from app.utils.security import get_current_user

router = APIRouter(prefix="/automation", tags=["Automation"])


class AutomationRunResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    job_id: uuid.UUID
    status: str
    error_message: Optional[str] = None
    logs: Optional[str] = None
    created_at: str

    model_config = {"from_attributes": True}


@router.post("/apply-assist/{job_id}", response_model=AutomationRunResponse, status_code=201)
async def apply_assist(
    job_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    run = await start_apply_assist(db, current_user, job_id)
    return run


@router.get("/runs/{run_id}", response_model=AutomationRunResponse)
async def get_run(
    run_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await get_automation_run(db, current_user, run_id)
