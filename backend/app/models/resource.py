from __future__ import annotations
from sqlalchemy import String, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import TYPE_CHECKING
import uuid

from app.db.base_class import Base

if TYPE_CHECKING:
    from app.models.topic import Topic

class Resource(Base):
    __tablename__ = "resources"
    
    topic_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("topics.id", ondelete="CASCADE"), index=True)
    level: Mapped[str | None] = mapped_column(String(50), nullable=True)
    resource_name: Mapped[str] = mapped_column(String(255))
    platform: Mapped[str | None] = mapped_column(String(255), nullable=True)
    resource_type: Mapped[str | None] = mapped_column(String(100), nullable=True)
    url: Mapped[str | None] = mapped_column(String(512), nullable=True)
    recommendation_priority: Mapped[int | None] = mapped_column(Integer, nullable=True)
    
    topic: Mapped[Topic] = relationship(back_populates="resources")
