from __future__ import annotations
from sqlalchemy import String, ForeignKey, Integer, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import TYPE_CHECKING, Optional
import uuid

from app.db.base_class import Base

if TYPE_CHECKING:
    from app.models.topic import Topic
    from app.models.exam import Exam

class Resource(Base):
    __tablename__ = "resources"
    
    topic_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("topics.id", ondelete="CASCADE"), nullable=True, index=True)
    exam_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("exams.id", ondelete="CASCADE"), nullable=True, index=True)
    level: Mapped[str | None] = mapped_column(String(50), nullable=True)
    resource_name: Mapped[str] = mapped_column(String(255))
    platform: Mapped[str | None] = mapped_column(String(255), nullable=True)
    resource_type: Mapped[str | None] = mapped_column(String(100), nullable=True)
    url: Mapped[str | None] = mapped_column(String(512), nullable=True)
    recommendation_priority: Mapped[int | None] = mapped_column(Integer, nullable=True)
    year: Mapped[int | None] = mapped_column(Integer, nullable=True)
    file_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    file_size: Mapped[str | None] = mapped_column(String(50), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default='true')
    
    topic: Mapped[Optional[Topic]] = relationship(back_populates="resources")
    exam: Mapped[Optional[Exam]] = relationship(foreign_keys=[exam_id])
