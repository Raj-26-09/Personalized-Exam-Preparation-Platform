import uuid
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import String, ForeignKey, Float, DateTime, Integer
from datetime import datetime

from app.db.base_class import Base

class StudySession(Base):
    __tablename__ = "study_sessions"
    
    # Note: id and created_at are inherited from Base
    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    topic_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("topics.id", ondelete="CASCADE"), index=True)
    planned_date: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    estimated_hours: Mapped[float] = mapped_column(Float)
    status: Mapped[str] = mapped_column(String(50), default="Pending")  # Pending, In Progress, Completed, Skipped

class StudyProgress(Base):
    __tablename__ = "study_progress"
    
    # Note: id and created_at are inherited from Base
    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    topic_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("topics.id", ondelete="CASCADE"), index=True)
    completion_percentage: Mapped[float] = mapped_column(Float, default=0.0)
    last_studied: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    total_time_spent: Mapped[float] = mapped_column(Float, default=0.0)
    revision_count: Mapped[int] = mapped_column(Integer, default=0)
