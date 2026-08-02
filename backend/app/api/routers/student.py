from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
import uuid

from app.api.deps import get_db
from app.schemas.student import (
    StudentCreate, StudentResponse,
    StudentAssessmentCreate, StudentAssessmentResponse,
    StudentTopicSelectionCreate, StudentTopicSelectionResponse,
    StudentProfileResponse
)
from app.services.student import StudentService

router = APIRouter(tags=["Students"])
student_service = StudentService()

@router.post("/students", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
def create_student(student_in: StudentCreate, db: Session = Depends(get_db)):
    """Create a new student."""
    return student_service.create_student(db, student_in)

@router.get("/students/{student_id}", response_model=StudentResponse)
def get_student(student_id: uuid.UUID, db: Session = Depends(get_db)):
    """Retrieve a specific student by ID."""
    return student_service.get_student(db, student_id)

@router.post("/students/{student_id}/assessment", response_model=StudentAssessmentResponse, status_code=status.HTTP_201_CREATED)
def add_student_assessment(student_id: uuid.UUID, assessment_in: StudentAssessmentCreate, db: Session = Depends(get_db)):
    """Submit an initial assessment for a student."""
    return student_service.add_assessment(db, student_id, assessment_in)

@router.post("/students/{student_id}/topics", response_model=StudentTopicSelectionResponse, status_code=status.HTTP_201_CREATED)
def add_topic_selection(student_id: uuid.UUID, selection_in: StudentTopicSelectionCreate, db: Session = Depends(get_db)):
    """Select topics for a student."""
    return student_service.add_topic_selection(db, student_id, selection_in)

@router.get("/students/{student_id}/profile", response_model=StudentProfileResponse)
def get_student_profile(student_id: uuid.UUID, db: Session = Depends(get_db)):
    """Retrieve the full profile of a student including assessments and selected topics."""
    return student_service.get_profile(db, student_id)
