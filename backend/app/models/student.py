from __future__ import annotations
import uuid
from typing import List
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, Integer, ForeignKey, JSON, DateTime
from datetime import datetime

from app.db.base_class import Base

class Student(Base):
    __tablename__ = "students"

    full_name: Mapped[str] = mapped_column(String(255))
    email: Mapped[str | None] = mapped_column(String(255), unique=True, index=True, nullable=True)
    hashed_password: Mapped[str | None] = mapped_column(String(255), nullable=True)
    google_id: Mapped[str | None] = mapped_column(String(255), unique=True, index=True, nullable=True)
    profile_picture: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    college_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    degree: Mapped[str | None] = mapped_column(String(255), nullable=True)
    graduation_year: Mapped[int | None] = mapped_column(Integer, nullable=True)
    selected_exam: Mapped[str | None] = mapped_column(String(255), nullable=True)
    role: Mapped[str] = mapped_column(String(50), default="student", server_default="student", nullable=False, index=True)

    assessments: Mapped[List[StudentAssessment]] = relationship(
        "StudentAssessment", back_populates="student", cascade="all, delete-orphan"
    )
    topic_selections: Mapped[List[StudentTopicSelection]] = relationship(
        "StudentTopicSelection", back_populates="student", cascade="all, delete-orphan"
    )


class StudentAssessment(Base):
    __tablename__ = "student_assessments"

    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    assessment_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True, default=None)
    experience_level: Mapped[str | None] = mapped_column(String(100), nullable=True)
    confidence_score: Mapped[int | None] = mapped_column(Integer, nullable=True)
    preferred_learning_style: Mapped[str | None] = mapped_column(String(100), nullable=True)
    daily_study_hours: Mapped[int | None] = mapped_column(Integer, nullable=True)

    student: Mapped[Student] = relationship("Student", back_populates="assessments")


class StudentTopicSelection(Base):
    __tablename__ = "student_topic_selections"

    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    selected_subject: Mapped[str] = mapped_column(String(255))
    selected_topics: Mapped[list] = mapped_column(JSON, default=list)

    student: Mapped[Student] = relationship("Student", back_populates="topic_selections")
