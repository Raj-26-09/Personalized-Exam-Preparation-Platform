from __future__ import annotations
import uuid
from typing import Optional
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey, JSON
from app.db.base_class import Base

class AdminAuditLog(Base):
    __tablename__ = "admin_audit_logs"

    admin_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    admin_email: Mapped[str] = mapped_column(String(255))
    action: Mapped[str] = mapped_column(String(100), index=True)  # e.g. "admin_login", "view_student", "update_resource"
    target_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)  # e.g. "student", "resource", "curriculum"
    target_id: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    details: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    admin = relationship("Student")
