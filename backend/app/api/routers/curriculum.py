from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
import uuid

from app.api.deps import get_db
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

@router.get("/resources/{resource_id}", response_model=ResourceResponse)
def get_resource(resource_id: uuid.UUID, db: Session = Depends(get_db)):
    """Retrieve a specific resource by ID."""
    return curriculum_service.get_resource(db, resource_id)

@router.get("/resources", response_model=List[ResourceResponse])
def get_all_resources(limit: int = 100, db: Session = Depends(get_db)):
    """Retrieve all Excel-seeded resources from PostgreSQL."""
    return curriculum_service.get_all_resources(db, limit=limit)
