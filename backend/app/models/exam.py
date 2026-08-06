from __future__ import annotations
from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List, TYPE_CHECKING

from app.db.base_class import Base

if TYPE_CHECKING:
    from app.models.subject import Subject

class Exam(Base):
    __tablename__ = "exams"
    
    code: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(255), index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    
    subjects: Mapped[List[Subject]] = relationship(back_populates="exam", cascade="all, delete-orphan")
