import uuid
from datetime import datetime
import enum
from typing import Optional, List
from sqlalchemy import String, Integer, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class RemotePreference(str, enum.Enum):
    remote = "remote"
    onsite = "onsite"
    hybrid = "hybrid"


class JobPreference(Base):
    __tablename__ = "job_preferences"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    target_roles: Mapped[Optional[List[str]]] = mapped_column(ARRAY(String), nullable=True)
    locations: Mapped[Optional[List[str]]] = mapped_column(ARRAY(String), nullable=True)
    remote_preference: Mapped[Optional[RemotePreference]] = mapped_column(Enum(RemotePreference), nullable=True)
    min_salary: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    experience_level: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    preferred_companies: Mapped[Optional[List[str]]] = mapped_column(ARRAY(String), nullable=True)
    excluded_companies: Mapped[Optional[List[str]]] = mapped_column(ARRAY(String), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="preferences")
