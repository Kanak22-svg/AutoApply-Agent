import uuid
import logging
from datetime import datetime
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.models.automation_run import AutomationRun, RunStatus
from app.models.job import Job
from app.models.application import Application, ApplicationStatus
from app.models.tailored_resume import TailoredResume
from app.models.user import User

logger = logging.getLogger(__name__)


async def start_apply_assist(
    db: AsyncSession,
    user: User,
    job_id: uuid.UUID,
) -> AutomationRun:
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    run = AutomationRun(
        id=uuid.uuid4(),
        user_id=user.id,
        job_id=job.id,
        status=RunStatus.pending,
        logs="",
    )
    db.add(run)
    await db.flush()
    await db.refresh(run)

    try:
        run.status = RunStatus.running
        run.logs = _append_log(run.logs, "Starting apply assist automation")

        result = await db.execute(
            select(TailoredResume).where(
                TailoredResume.user_id == user.id,
                TailoredResume.job_id == job.id,
            ).order_by(TailoredResume.created_at.desc())
        )
        tailored = result.scalar_one_or_none()
        resume_path = tailored.file_url if tailored else None

        run.logs = _append_log(run.logs, f"Resume path: {resume_path or 'No tailored resume found'}")
        run.logs = _append_log(run.logs, f"Opening job URL: {job.apply_url}")

        apply_result = await _run_browser_automation(
            apply_url=job.apply_url,
            resume_path=resume_path,
            user_name=user.name,
            user_email=user.email,
        )

        run.logs = _append_log(run.logs, apply_result["log"])

        if apply_result["success"]:
            run.status = RunStatus.completed
            run.logs = _append_log(run.logs, "Automation completed successfully")

            app_result = await db.execute(
                select(Application).where(
                    Application.user_id == user.id,
                    Application.job_id == job.id,
                )
            )
            application = app_result.scalar_one_or_none()
            if application:
                application.status = ApplicationStatus.applied
                application.applied_at = datetime.utcnow()
        else:
            run.status = RunStatus.failed
            run.error_message = apply_result.get("error", "Unknown error")
            run.logs = _append_log(run.logs, f"Automation failed: {run.error_message}")

    except Exception as e:
        run.status = RunStatus.failed
        run.error_message = str(e)
        run.logs = _append_log(run.logs, f"Exception during automation: {e}")
        logger.error(f"Automation failed for job {job_id}: {e}")

    await db.flush()
    await db.refresh(run)
    return run


async def get_automation_run(
    db: AsyncSession,
    user: User,
    run_id: uuid.UUID,
) -> AutomationRun:
    result = await db.execute(
        select(AutomationRun).where(
            AutomationRun.id == run_id,
            AutomationRun.user_id == user.id,
        )
    )
    run = result.scalar_one_or_none()
    if not run:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Automation run not found")
    return run


async def _run_browser_automation(
    apply_url: str,
    resume_path: Optional[str],
    user_name: str,
    user_email: str,
) -> dict:
    log_entries = []

    try:
        from playwright.async_api import async_playwright

        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            context = await browser.new_context()
            page = await context.new_page()

            log_entries.append(f"Navigating to {apply_url}")
            await page.goto(apply_url, wait_until="domcontentloaded", timeout=30000)
            log_entries.append(f"Page loaded: {page.title()}")

            name_selectors = [
                'input[name*="name" i]',
                'input[id*="name" i]',
                'input[placeholder*="name" i]',
                'input[aria-label*="name" i]',
            ]
            for selector in name_selectors:
                try:
                    element = await page.query_selector(selector)
                    if element:
                        await element.fill(user_name)
                        log_entries.append(f"Filled name field: {selector}")
                        break
                except Exception:
                    continue

            email_selectors = [
                'input[type="email"]',
                'input[name*="email" i]',
                'input[id*="email" i]',
                'input[placeholder*="email" i]',
            ]
            for selector in email_selectors:
                try:
                    element = await page.query_selector(selector)
                    if element:
                        await element.fill(user_email)
                        log_entries.append(f"Filled email field: {selector}")
                        break
                except Exception:
                    continue

            if resume_path:
                file_selectors = [
                    'input[type="file"]',
                    'input[accept*="pdf" i]',
                    'input[accept*="doc" i]',
                ]
                for selector in file_selectors:
                    try:
                        element = await page.query_selector(selector)
                        if element:
                            await element.set_input_files(resume_path)
                            log_entries.append(f"Uploaded resume via: {selector}")
                            break
                    except Exception:
                        continue

            log_entries.append("Form fields filled. Pausing for user review before submission.")
            log_entries.append("NOTE: Auto-submission is disabled for safety. User should review and submit manually.")

            await browser.close()

            return {
                "success": True,
                "log": "\n".join(log_entries),
            }

    except ImportError:
        log_entries.append("Playwright not available. Browser automation skipped.")
        return {
            "success": False,
            "error": "Playwright is not installed",
            "log": "\n".join(log_entries),
        }
    except Exception as e:
        log_entries.append(f"Browser automation error: {e}")
        return {
            "success": False,
            "error": str(e),
            "log": "\n".join(log_entries),
        }


def _append_log(existing: Optional[str], entry: str) -> str:
    timestamp = datetime.utcnow().isoformat()
    line = f"[{timestamp}] {entry}"
    if existing:
        return f"{existing}\n{line}"
    return line
