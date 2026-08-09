from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
import uuid
from pydantic import BaseModel

from app.api.deps import get_db, get_current_user
from app.schemas.student import (
    StudentCreate, StudentResponse,
    StudentAssessmentCreate, StudentAssessmentResponse,
    StudentTopicSelectionCreate, StudentTopicSelectionResponse,
    StudentProfileResponse
)
from app.models.student import Student
from app.services.student import StudentService

router = APIRouter(tags=["Students"])
student_service = StudentService()

class UpdateStudentProfileRequest(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    college_name: Optional[str] = None
    degree: Optional[str] = None
    graduation_year: Optional[int] = None
    selected_exam: Optional[str] = None

def check_student_ownership(student_id: uuid.UUID, current_user: Student):
    if student_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Cannot access or modify another student's private data"
        )

@router.get("/students/me", response_model=StudentResponse)
def get_current_student_info(current_user: Student = Depends(get_current_user)):
    """Retrieve profile details of currently authenticated student."""
    return StudentResponse.model_validate(current_user)

@router.put("/students/me", response_model=StudentResponse)
def update_current_student_info(
    req: UpdateStudentProfileRequest,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update profile details of currently authenticated student."""
    if req.full_name is not None:
        current_user.full_name = req.full_name
    if req.email is not None:
        current_user.email = req.email
    if req.college_name is not None:
        current_user.college_name = req.college_name
    if req.degree is not None:
        current_user.degree = req.degree
    if req.graduation_year is not None:
        current_user.graduation_year = req.graduation_year
    if req.selected_exam is not None:
        current_user.selected_exam = req.selected_exam

    db.commit()
    db.refresh(current_user)
    return StudentResponse.model_validate(current_user)

@router.post("/students", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
def create_student(student_in: StudentCreate, db: Session = Depends(get_db)):
    """Create a new student."""
    return student_service.create_student(db, student_in)

@router.get("/students/{student_id}", response_model=StudentResponse)
def get_student(
    student_id: uuid.UUID,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve a specific student by ID (Ownership Verified)."""
    check_student_ownership(student_id, current_user)
    return student_service.get_student(db, student_id)

@router.post("/students/{student_id}/assessment", response_model=StudentAssessmentResponse, status_code=status.HTTP_201_CREATED)
def add_student_assessment(
    student_id: uuid.UUID,
    assessment_in: StudentAssessmentCreate,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Submit an initial assessment for a student (Ownership Verified)."""
    check_student_ownership(student_id, current_user)
    return student_service.add_assessment(db, student_id, assessment_in)

@router.post("/students/{student_id}/topics", response_model=StudentTopicSelectionResponse, status_code=status.HTTP_201_CREATED)
def add_topic_selection(
    student_id: uuid.UUID,
    selection_in: StudentTopicSelectionCreate,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Select topics for a student (Ownership Verified)."""
    check_student_ownership(student_id, current_user)
    return student_service.add_topic_selection(db, student_id, selection_in)

@router.get("/students/{student_id}/profile", response_model=StudentProfileResponse)
def get_student_profile(
    student_id: uuid.UUID,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve the full profile of a student including assessments and selected topics (Ownership Verified)."""
    check_student_ownership(student_id, current_user)
    return student_service.get_profile(db, student_id)
