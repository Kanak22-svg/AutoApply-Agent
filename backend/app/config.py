from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+asyncpg://chhsingh@localhost:5432/autoapply"
    REDIS_URL: str = "redis://localhost:6379/0"
    SECRET_KEY: str = "dev-secret-key-change-in-production"
    ANTHROPIC_API_KEY: str = ""
    APIFY_API_TOKEN: str = ""
    UPLOAD_DIR: str = "./uploads"
    APIFY_ACTOR_ID: str = "shahidirfan/LinkedIn-Job-Scraper"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    ALGORITHM: str = "HS256"
    AI_MODEL: str = "claude-sonnet-4-20250514"

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }


@lru_cache
def get_settings() -> Settings:
    return Settings()
