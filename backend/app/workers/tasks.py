import uuid
import asyncio
import logging
from sqlalchemy import select
from app.workers.celery_app import celery_app
from app.database import async_session_factory
from app.models.resume import Resume
from app.models.user import User
from app.models.job import Job
from app.services.resume_parser import parse_resume_file, extract_structured_data
from app.services.apify_connector import ApifyConnector
from app.services.matching_service import match_job as _match_job

logger = logging.getLogger(__name__)


def _run_async(coro):
    loop = asyncio.new_event_loop()
    try:
        return loop.run_until_complete(coro)
    finally:
        loop.close()


@celery_app.task(bind=True, name="fetch_jobs_task", max_retries=3)
def fetch_jobs_task(self, user_id: str, preferences: dict):
    try:
        connector = ApifyConnector()
        target_roles = preferences.get("target_roles", [])
        locations = preferences.get("locations", [])
        query = ", ".join(target_roles) if target_roles else "Software Engineer"
        location = locations[0] if locations else None
        job_type = preferences.get("remote_preference")

        raw_jobs = connector.search_jobs(query, location, job_type, limit=25)

        async def store_jobs():
            async with async_session_factory() as db:
                stored = 0
                for raw in raw_jobs:
                    result = await db.execute(
                        select(Job).where(Job.apply_url == raw["apply_url"])
                    )
                    if result.scalar_one_or_none():
                        continue

                    job = Job(
                        id=uuid.uuid4(),
                        source=raw.get("source", "linkedin"),
                        title=raw["title"],
                        company=raw["company"],
                        location=raw.get("location"),
                        description=raw.get("description"),
                        apply_url=raw["apply_url"],
                        job_type=raw.get("job_type"),
                        skills_required=raw.get("skills_required") or None,
                    )
                    db.add(job)
                    stored += 1
                await db.commit()
                return stored

        stored_count = _run_async(store_jobs())
        logger.info(f"fetch_jobs_task: stored {stored_count} new jobs for user {user_id}")
        return {"status": "completed", "jobs_stored": stored_count}

    except Exception as exc:
        logger.error(f"fetch_jobs_task failed: {exc}")
        self.retry(exc=exc, countdown=60)


@celery_app.task(bind=True, name="match_jobs_task", max_retries=3)
def match_jobs_task(self, user_id: str, job_ids: list[str]):
    try:
        async def run_matches():
            async with async_session_factory() as db:
                uid = uuid.UUID(user_id)
                result = await db.execute(select(User).where(User.id == uid))
                user = result.scalar_one_or_none()
                if not user:
                    raise ValueError(f"User {user_id} not found")

                matched = 0
                for jid_str in job_ids:
                    try:
                        jid = uuid.UUID(jid_str)
                        await _match_job(db, user, jid)
                        matched += 1
                    except Exception as e:
                        logger.warning(f"Failed to match job {jid_str}: {e}")
                        continue

                await db.commit()
                return matched

        matched_count = _run_async(run_matches())
        logger.info(f"match_jobs_task: matched {matched_count} jobs for user {user_id}")
        return {"status": "completed", "jobs_matched": matched_count}

    except Exception as exc:
        logger.error(f"match_jobs_task failed: {exc}")
        self.retry(exc=exc, countdown=60)


@celery_app.task(bind=True, name="parse_resume_task", max_retries=3)
def parse_resume_task(self, resume_id: str):
    try:
        async def run_parse():
            async with async_session_factory() as db:
                rid = uuid.UUID(resume_id)
                result = await db.execute(select(Resume).where(Resume.id == rid))
                resume = result.scalar_one_or_none()
                if not resume:
                    raise ValueError(f"Resume {resume_id} not found")

                parsed_text = parse_resume_file(resume.file_url)
                structured = await extract_structured_data(parsed_text)

                resume.parsed_text = parsed_text
                resume.structured_json = structured
                await db.commit()
                return True

        _run_async(run_parse())
        logger.info(f"parse_resume_task: parsed resume {resume_id}")
        return {"status": "completed", "resume_id": resume_id}

    except Exception as exc:
        logger.error(f"parse_resume_task failed: {exc}")
        self.retry(exc=exc, countdown=30)
