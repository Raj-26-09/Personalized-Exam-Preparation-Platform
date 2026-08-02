from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
import uuid

from app.api.deps import get_db
from app.schemas.assessment import AssessmentStartResponse, AssessmentSubmitRequest, AssessmentResultResponse
from app.services.assessment.assessment_engine import AssessmentEngine

router = APIRouter(tags=["Assessment"])
assessment_engine = AssessmentEngine()

@router.post("/students/{student_id}/assessment/start", response_model=AssessmentStartResponse, status_code=status.HTTP_201_CREATED)
def start_assessment(student_id: uuid.UUID, db: Session = Depends(get_db)):
    """Initialize an assessment and return selected questions."""
    return assessment_engine.start_assessment(db, student_id)

@router.post("/students/{student_id}/assessment/submit", response_model=AssessmentResultResponse)
def submit_assessment(student_id: uuid.UUID, submit_in: AssessmentSubmitRequest, db: Session = Depends(get_db)):
    """Submit answers for a specific assessment."""
    # Ensure the assessment belongs to the student (engine could verify this, or we just submit)
    # The submit_assessment method in the engine will look it up by assessment_id anyway.
    return assessment_engine.submit_assessment(db, submit_in.assessment_id, submit_in.answers)
