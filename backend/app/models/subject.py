from __future__ import annotations
import uuid
from typing import List, TYPE_CHECKING

from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base

if TYPE_CHECKING:
    from app.models.exam import Exam
    from app.models.topic import Topic

class Subject(Base):
    __tablename__ = "subjects"
    
    exam_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("exams.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(255), index=True)
    
    exam: Mapped[Exam] = relationship(back_populates="subjects")
    topics: Mapped[List[Topic]] = relationship(back_populates="subject", cascade="all, delete-orphan")
