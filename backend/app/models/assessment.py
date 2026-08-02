import uuid
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import String, ForeignKey, JSON, Float, DateTime
from datetime import datetime

from app.db.base_class import Base

class AdaptiveAssessment(Base):
    __tablename__ = "adaptive_assessments"
    
    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    status: Mapped[str] = mapped_column(String(50), default="pending")  # pending, completed
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    selected_question_ids: Mapped[list] = mapped_column(JSON)
    score: Mapped[float | None] = mapped_column(Float)
    percentage: Mapped[float | None] = mapped_column(Float)
    category: Mapped[str | None] = mapped_column(String(100))
    topic_analysis: Mapped[dict | None] = mapped_column(JSON)
