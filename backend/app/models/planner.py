from __future__ import annotations
import uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey, Float, DateTime, Integer
from datetime import datetime
from typing import TYPE_CHECKING

from app.db.base_class import Base

if TYPE_CHECKING:
    from app.models.student import Student
    from app.models.topic import Topic

class StudySession(Base):
    __tablename__ = "study_sessions"

    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    topic_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("topics.id", ondelete="CASCADE"), index=True)
    planned_date: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    estimated_hours: Mapped[float] = mapped_column(Float)
    status: Mapped[str] = mapped_column(String(50), default="Pending")  # Pending, In Progress, Completed, Skipped

    student: Mapped[Student] = relationship("Student")
    topic: Mapped[Topic] = relationship("Topic")

class StudyProgress(Base):
    __tablename__ = "study_progress"

    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    topic_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("topics.id", ondelete="CASCADE"), index=True)
    completion_percentage: Mapped[float] = mapped_column(Float, default=0.0)
    last_studied: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True, default=None)
    total_time_spent: Mapped[float] = mapped_column(Float, default=0.0)
    revision_count: Mapped[int] = mapped_column(Integer, default=0)

    student: Mapped[Student] = relationship("Student")
    topic: Mapped[Topic] = relationship("Topic")

