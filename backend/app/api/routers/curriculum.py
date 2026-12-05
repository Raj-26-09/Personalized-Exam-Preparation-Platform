from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
import os
import re

from app.api.deps import get_db, get_current_user_optional
from app.models.exam import Exam
from app.models.student import Student
from app.schemas.curriculum import ExamResponse, SubjectResponse, TopicResponse, ResourceResponse
from app.services.curriculum import CurriculumService

router = APIRouter(tags=["Curriculum"])
curriculum_service = CurriculumService()

@router.get("/exams", response_model=List[ExamResponse])
def get_exams(db: Session = Depends(get_db)):
    """Retrieve all exams."""
    return curriculum_service.get_exams(db)

@router.get("/exams/{exam_id}", response_model=ExamResponse)
def get_exam(exam_id: uuid.UUID, db: Session = Depends(get_db)):
    """Retrieve a specific exam by ID."""
    return curriculum_service.get_exam(db, exam_id)

@router.get("/exams/{exam_id}/subjects", response_model=List[SubjectResponse])
def get_subjects_for_exam(exam_id: uuid.UUID, db: Session = Depends(get_db)):
    """Retrieve all subjects for a specific exam."""
    return curriculum_service.get_subjects_by_exam(db, exam_id)

@router.get("/subjects/{subject_id}", response_model=SubjectResponse)
def get_subject(subject_id: uuid.UUID, db: Session = Depends(get_db)):
    """Retrieve a specific subject by ID."""
    return curriculum_service.get_subject(db, subject_id)

@router.get("/subjects/{subject_id}/topics", response_model=List[TopicResponse])
def get_topics_for_subject(subject_id: uuid.UUID, db: Session = Depends(get_db)):
    """Retrieve all topics for a specific subject."""
    return curriculum_service.get_topics_by_subject(db, subject_id)

@router.get("/topics/{topic_id}", response_model=TopicResponse)
def get_topic(topic_id: uuid.UUID, db: Session = Depends(get_db)):
    """Retrieve a specific topic by ID."""
    return curriculum_service.get_topic(db, topic_id)

@router.get("/topics/{topic_id}/resources", response_model=List[ResourceResponse])
def get_resources_for_topic(topic_id: uuid.UUID, db: Session = Depends(get_db)):
    """Retrieve all resources for a specific topic."""
    return curriculum_service.get_resources_by_topic(db, topic_id)

@router.get("/resources/{resource_id}/download")
def download_resource(
    resource_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: Optional[Student] = Depends(get_current_user_optional)
):
    """Serve question paper PDF as direct attachment download. Inactive resources are restricted to admins."""
    resource = curriculum_service.get_resource(db, resource_id)
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")

    is_admin = current_user and getattr(current_user, "role", "").lower() == "admin"
    if not resource.is_active and not is_admin:
        raise HTTPException(status_code=404, detail="Resource is inactive or unavailable")

    file_path = curriculum_service.get_resource_file_path(resource)
    if not file_path or not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="PDF file not found on PrepAI storage")

    exam_name = "GATE_CSE"
    if resource.exam_id:
        exam = db.query(Exam).filter(Exam.id == resource.exam_id).first()
        if exam:
            exam_name = re.sub(r'[^a-zA-Z0-9]+', '_', exam.code.upper()).strip('_')
    year_str = f"_{resource.year}" if resource.year else ""
    clean_filename = f"{exam_name}{year_str}_Question_Paper.pdf"

    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        filename=clean_filename,
        headers={"Content-Disposition": f'attachment; filename="{clean_filename}"'}
    )

@router.get("/resources", response_model=List[ResourceResponse])
def get_all_resources(
    limit: int = 100,
    type: Optional[str] = None,
    resource_type: Optional[str] = None,
    category: Optional[str] = None,
    exam: Optional[str] = None,
    exam_id: Optional[uuid.UUID] = None,
    active_only: bool = True,
    db: Session = Depends(get_db)
):
    """Retrieve all resources from PostgreSQL with category/exam filtering."""
    return curriculum_service.get_all_resources(
        db,
        limit=limit,
        category=category,
        resource_type=resource_type or type,
        exam=exam,
        exam_id=exam_id,
        active_only=active_only
    )

@router.get("/resources/{resource_id}", response_model=ResourceResponse)
def get_resource(
    resource_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: Optional[Student] = Depends(get_current_user_optional)
):
    """Retrieve a specific resource by ID."""
    is_admin = current_user and getattr(current_user, "role", "").lower() == "admin"
    return curriculum_service.get_resource(db, resource_id, active_only=not is_admin)
