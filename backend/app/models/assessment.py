from __future__ import annotations
import uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey, JSON, Integer, DateTime
from datetime import datetime
from typing import List, TYPE_CHECKING

from app.db.base_class import Base

if TYPE_CHECKING:
    from app.models.student import Student
    from app.models.topic import Topic

class AssessmentSession(Base):
    __tablename__ = "assessment_sessions"

    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    topic_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("topics.id", ondelete="CASCADE"), index=True)
    
    status: Mapped[str] = mapped_column(String(50), default="in_progress")  # in_progress, completed
    predicted_level: Mapped[str | None] = mapped_column(String(50), nullable=True) # Beginner, Intermediate, Advanced
    
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    
    student: Mapped[Student] = relationship("Student")
    topic: Mapped[Topic] = relationship("Topic")
    messages: Mapped[List[AssessmentMessage]] = relationship(
        "AssessmentMessage", 
        back_populates="session", 
        cascade="all, delete-orphan",
        order_by="AssessmentMessage.turn_number"
    )

class AssessmentMessage(Base):
    __tablename__ = "assessment_messages"
    
    session_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("assessment_sessions.id", ondelete="CASCADE"), index=True)
    sender: Mapped[str] = mapped_column(String(50)) # "ai" or "student"
    content: Mapped[str] = mapped_column(String) # The actual message text
    turn_number: Mapped[int] = mapped_column(Integer)
    metadata_json: Mapped[dict | None] = mapped_column(JSON, nullable=True) # To store raw LLM json if needed
    
    session: Mapped[AssessmentSession] = relationship("AssessmentSession", back_populates="messages")
