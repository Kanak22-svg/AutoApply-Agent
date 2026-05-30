import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.database import engine, Base
from app.models import user, resume, job, job_preference, job_match, tailored_resume, application, automation_run
from app.routers import auth, resumes, jobs, matches, preferences, applications, tailoring, automation

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logging.info("Database tables created")
    yield


app = FastAPI(
    title="LinkedIn Job Search Auto-Apply Agent",
    description="Backend API for automated job searching, matching, and application assistance",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logging.error(f"Unhandled error: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc)},
    )


app.include_router(auth.router, prefix="/api")
app.include_router(resumes.router, prefix="/api")
app.include_router(jobs.router, prefix="/api")
app.include_router(matches.router, prefix="/api")
app.include_router(preferences.router, prefix="/api")
app.include_router(applications.router, prefix="/api")
app.include_router(tailoring.router, prefix="/api")
app.include_router(automation.router, prefix="/api")


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "autoapply-backend"}


@app.get("/")
async def root():
    return {
        "message": "LinkedIn Job Search Auto-Apply Agent API",
        "docs": "/docs",
        "health": "/health",
    }
