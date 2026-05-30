import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from fastapi import HTTPException, UploadFile, status
from app.models.resume import Resume
from app.models.user import User
from app.schemas.resume import ResumeUpdate
from app.utils.file_utils import save_upload_file
from app.services.resume_parser import parse_resume_file, extract_structured_data


async def upload_resume(db: AsyncSession, user: User, file: UploadFile) -> Resume:
    if file.filename:
        ext = file.filename.rsplit(".", 1)[-1].lower()
        if ext not in ("pdf", "docx"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only PDF and DOCX files are supported",
            )

    file_path = await save_upload_file(file)
    parsed_text = parse_resume_file(file_path)
    structured = await extract_structured_data(parsed_text)

    result = await db.execute(
        select(Resume).where(Resume.user_id == user.id, Resume.is_default == True)
    )
    has_default = result.scalar_one_or_none() is not None

    resume = Resume(
        id=uuid.uuid4(),
        user_id=user.id,
        file_url=file_path,
        parsed_text=parsed_text,
        structured_json=structured,
        is_default=not has_default,
    )
    db.add(resume)
    await db.flush()
    await db.refresh(resume)
    return resume


async def list_resumes(db: AsyncSession, user: User) -> list:
    result = await db.execute(
        select(Resume).where(Resume.user_id == user.id).order_by(Resume.created_at.desc())
    )
    return list(result.scalars().all())


async def get_resume(db: AsyncSession, user: User, resume_id: uuid.UUID) -> Resume:
    result = await db.execute(
        select(Resume).where(Resume.id == resume_id, Resume.user_id == user.id)
    )
    resume = result.scalar_one_or_none()
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")
    return resume


async def update_resume(db: AsyncSession, user: User, resume_id: uuid.UUID, data: ResumeUpdate) -> Resume:
    resume = await get_resume(db, user, resume_id)

    if data.structured_json is not None:
        resume.structured_json = data.structured_json

    if data.is_default is not None and data.is_default:
        await db.execute(
            update(Resume)
            .where(Resume.user_id == user.id)
            .values(is_default=False)
        )
        resume.is_default = True

    await db.flush()
    await db.refresh(resume)
    return resume


async def delete_resume(db: AsyncSession, user: User, resume_id: uuid.UUID) -> None:
    resume = await get_resume(db, user, resume_id)
    await db.delete(resume)
    await db.flush()


async def get_default_resume(db: AsyncSession, user: User) -> Optional[Resume]:
    result = await db.execute(
        select(Resume).where(Resume.user_id == user.id, Resume.is_default == True)
    )
    return result.scalar_one_or_none()
