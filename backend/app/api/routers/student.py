from fastapi import APIRouter, Depends, status, HTTPException, UploadFile, File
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
from app.services.cloudinary_service import cloudinary_service

router = APIRouter(tags=["Students"])
student_service = StudentService()

class UpdateStudentProfileRequest(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    profile_picture: Optional[str] = None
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
    if req.profile_picture is not None:
        current_user.profile_picture = req.profile_picture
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

@router.post("/students/me/avatar", response_model=StudentResponse)
async def upload_student_avatar(
    file: UploadFile = File(...),
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Upload and set student's profile picture using Cloudinary."""
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Please upload an image file (JPG, PNG, WEBP, GIF)."
        )

    # 5 MB maximum size check
    max_bytes = 5 * 1024 * 1024
    content = await file.read()
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds the 5MB limit."
        )

    if not cloudinary_service.is_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Cloudinary service is not configured on the server."
        )

    try:
        public_id = f"student_avatar_{current_user.id}"
        upload_result = cloudinary_service.upload_image(
            file=content,
            folder="avatars",
            public_id=public_id,
            overwrite=True
        )
        current_user.profile_picture = upload_result["url"]
        db.commit()
        db.refresh(current_user)
        return StudentResponse.model_validate(current_user)
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to upload image to Cloudinary: {str(e)}"
        )

@router.delete("/students/me/avatar", response_model=StudentResponse)
def remove_student_avatar(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Remove student's custom profile avatar and reset to default."""
    if current_user.profile_picture:
        try:
            cloudinary_service.delete_asset(
                f"exam_prep_platform/avatars/student_avatar_{current_user.id}",
                resource_type="image"
            )
        except Exception:
            pass  # Best effort cleanup

    current_user.profile_picture = None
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
