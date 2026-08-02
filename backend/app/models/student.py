import uuid
from typing import List
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, Integer, ForeignKey, JSON, DateTime
from datetime import datetime

from app.db.base_class import Base

class Student(Base):
    __tablename__ = "students"
    
    full_name: Mapped[str] = mapped_column(String(255))
    email: Mapped[str | None] = mapped_column(String(255), unique=True, index=True)
    college_name: Mapped[str | None] = mapped_column(String(255))
    degree: Mapped[str | None] = mapped_column(String(255))
    graduation_year: Mapped[int | None] = mapped_column(Integer)
    selected_exam: Mapped[str | None] = mapped_column(String(255))
    
    assessments: Mapped[List["StudentAssessment"]] = relationship("StudentAssessment", back_populates="student", cascade="all, delete-orphan")
    topic_selections: Mapped[List["StudentTopicSelection"]] = relationship("StudentTopicSelection", back_populates="student", cascade="all, delete-orphan")


class StudentAssessment(Base):
    __tablename__ = "student_assessments"
    
    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    assessment_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    experience_level: Mapped[str | None] = mapped_column(String(100))
    confidence_score: Mapped[int | None] = mapped_column(Integer)
    preferred_learning_style: Mapped[str | None] = mapped_column(String(100))
    daily_study_hours: Mapped[int | None] = mapped_column(Integer)
    
    student: Mapped["Student"] = relationship("Student", back_populates="assessments")


class StudentTopicSelection(Base):
    __tablename__ = "student_topic_selections"
    
    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    selected_subject: Mapped[str] = mapped_column(String(255))
    selected_topics: Mapped[list] = mapped_column(JSON)
    
    student: Mapped["Student"] = relationship("Student", back_populates="topic_selections")
