from __future__ import annotations
from sqlalchemy import String, Integer, Text, ForeignKey, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List, Optional, TYPE_CHECKING
import uuid

from app.db.base_class import Base

if TYPE_CHECKING:
    from app.models.subject import Subject
    from app.models.resource import Resource

class Topic(Base):
    __tablename__ = "topics"

    subject_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("subjects.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(255), index=True)
    learning_order: Mapped[int | None] = mapped_column(Integer, nullable=True)
    difficulty: Mapped[str | None] = mapped_column(String(50), nullable=True)
    weightage: Mapped[str | None] = mapped_column(String(50), nullable=True)
    estimated_hours: Mapped[float | None] = mapped_column(Float, nullable=True)
    prerequisite_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("topics.id", ondelete="SET NULL"), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    ai_context: Mapped[str | None] = mapped_column(Text, nullable=True)

    subject: Mapped[Subject] = relationship(back_populates="topics")

    # Self-referencing relationship for prerequisite
    # remote_side must reference the actual column object, not a string, in SQLAlchemy 2.x
    prerequisite: Mapped[Optional[Topic]] = relationship(
        "Topic",
        foreign_keys=[prerequisite_id],
        remote_side="Topic.id",
        backref="dependent_topics",
    )

    resources: Mapped[List[Resource]] = relationship(back_populates="topic", cascade="all, delete-orphan")
