import uuid
import logging
from datetime import datetime
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from fastapi import HTTPException, status
from app.models.job import Job
from app.models.user import User
from app.models.application import Application, ApplicationStatus
from app.services.apify_connector import ApifyConnector

logger = logging.getLogger(__name__)


async def search_and_store_jobs(
    db: AsyncSession,
    query: Optional[str] = None,
    location: Optional[str] = None,
    job_type: Optional[str] = None,
    limit: int = 25,
) -> list:
    connector = ApifyConnector()
    search_query = query or "Software Engineer"
    raw_jobs = connector.search_jobs(search_query, location, job_type, limit)

    stored_jobs = []
    for raw in raw_jobs:
        result = await db.execute(
            select(Job).where(Job.apply_url == raw["apply_url"])
        )
        existing = result.scalar_one_or_none()
        if existing:
            stored_jobs.append(existing)
            continue

        posted = None
        if raw.get("posted_date"):
            try:
                pd = raw["posted_date"]
                if isinstance(pd, str):
                    # Handle relative dates like "1 week ago", "14 hours ago"
                    if "ago" in pd.lower():
                        from datetime import timedelta
                        import re
                        match = re.search(r'(\d+)\s*(hour|day|week|month)', pd.lower())
                        if match:
                            num = int(match.group(1))
                            unit = match.group(2)
                            delta_map = {"hour": timedelta(hours=num), "day": timedelta(days=num),
                                         "week": timedelta(weeks=num), "month": timedelta(days=num*30)}
                            posted = datetime.utcnow() - delta_map.get(unit, timedelta())
                    else:
                        posted = datetime.fromisoformat(pd.replace("Z", "+00:00"))
                else:
                    posted = pd
            except (ValueError, TypeError):
                posted = None

        job = Job(
            id=uuid.uuid4(),
            source=raw.get("source", "linkedin"),
            title=raw["title"],
            company=raw["company"],
            location=raw.get("location"),
            description=raw.get("description"),
            apply_url=raw["apply_url"],
            posted_date=posted,
            job_type=raw.get("job_type"),
            skills_required=raw.get("skills_required") or None,
        )
        db.add(job)
        stored_jobs.append(job)

    await db.flush()
    logger.info(f"Stored {len(stored_jobs)} jobs (deduplicated)")
    return stored_jobs


async def list_jobs(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 20,
    title: Optional[str] = None,
    company: Optional[str] = None,
    location: Optional[str] = None,
) -> tuple:
    query = select(Job)
    count_query = select(func.count(Job.id))

    if title:
        query = query.where(Job.title.ilike(f"%{title}%"))
        count_query = count_query.where(Job.title.ilike(f"%{title}%"))
    if company:
        query = query.where(Job.company.ilike(f"%{company}%"))
        count_query = count_query.where(Job.company.ilike(f"%{company}%"))
    if location:
        query = query.where(Job.location.ilike(f"%{location}%"))
        count_query = count_query.where(Job.location.ilike(f"%{location}%"))

    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    query = query.order_by(Job.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    jobs = list(result.scalars().all())

    return jobs, total


async def get_job(db: AsyncSession, job_id: uuid.UUID) -> Job:
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    return job


async def shortlist_job(db: AsyncSession, user: User, job_id: uuid.UUID) -> Application:
    job = await get_job(db, job_id)

    result = await db.execute(
        select(Application).where(
            Application.user_id == user.id,
            Application.job_id == job.id,
        )
    )
    existing = result.scalar_one_or_none()
    if existing:
        existing.status = ApplicationStatus.shortlisted
        await db.flush()
        await db.refresh(existing)
        return existing

    application = Application(
        id=uuid.uuid4(),
        user_id=user.id,
        job_id=job.id,
        status=ApplicationStatus.shortlisted,
    )
    db.add(application)
    await db.flush()
    await db.refresh(application)
    return application
