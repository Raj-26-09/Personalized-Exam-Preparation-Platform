from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
import uuid

from app.api.deps import get_db
from app.schemas.assessment import AssessmentStartRequest, AssessmentStartResponse, AssessmentTurnRequest, AssessmentTurnResponse, AssessmentResultResponse
from app.services.assessment_service import AssessmentService

router = APIRouter(tags=["Assessment"])
assessment_service = AssessmentService()

@router.post("/assessment/start", response_model=AssessmentStartResponse, status_code=status.HTTP_201_CREATED)
def start_assessment(req: AssessmentStartRequest, db: Session = Depends(get_db)):
    """Initialize a dynamic LLM assessment session and return the first question."""
    return assessment_service.start_assessment(db, req.student_id, req.topic_id)

@router.post("/assessment/submit-answer", response_model=AssessmentTurnResponse)
def submit_answer(req: AssessmentTurnRequest, db: Session = Depends(get_db)):
    """Submit a student's answer and get the next question or the final evaluation."""
    return assessment_service.submit_answer(db, req.session_id, req.student_answer)

@router.get("/assessment/session/{session_id}/results", response_model=AssessmentResultResponse)
def get_assessment_results(session_id: uuid.UUID, db: Session = Depends(get_db)):
    """Get the full transcript and recommended resources for a completed session."""
    return assessment_service.get_results(db, session_id)
