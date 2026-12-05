from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
import uuid
from pydantic import BaseModel

from app.api.deps import get_db, get_current_user, get_current_user_or_demo
from app.schemas.assessment import AssessmentStartRequest, AssessmentStartResponse, AssessmentTurnRequest, AssessmentTurnResponse, AssessmentResultResponse
from app.services.assessment_service import AssessmentService
from app.models.student import Student

router = APIRouter(tags=["Assessment"])
assessment_service = AssessmentService()

class ResponseSubmissionRequest(BaseModel):
    student_answer: str

# Canonical Plural & Alias Singular Endpoints

@router.post("/assessments/start", response_model=AssessmentStartResponse, status_code=status.HTTP_201_CREATED)
@router.post("/assessment/start", response_model=AssessmentStartResponse, status_code=status.HTTP_201_CREATED)
def start_assessment(
    req: AssessmentStartRequest,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Initialize a dynamic assessment session and return the first question."""
    student_id = current_user.id
    return assessment_service.start_assessment(db, student_id, req.topic_id)

@router.post("/assessments/{session_id}/responses", response_model=AssessmentTurnResponse)
@router.post("/assessment/submit-answer", response_model=AssessmentTurnResponse)
def submit_answer(
    req: Optional[AssessmentTurnRequest] = None,
    session_id: Optional[uuid.UUID] = None,
    body: Optional[ResponseSubmissionRequest] = None,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Submit a student's answer and get the next question or final evaluation (JWT Protected)."""
    target_session_id = session_id or (req.session_id if req else None)
    target_answer = (body.student_answer if body else None) or (req.student_answer if req else "")

    if not target_session_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="session_id is required")

    return assessment_service.submit_answer(db, target_session_id, target_answer)

@router.post("/assessments/{session_id}/submit", response_model=AssessmentResultResponse)
def submit_and_finalize_assessment(
    session_id: uuid.UUID,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Finalize an assessment session and generate preparation category evaluation (JWT Protected)."""
    return assessment_service.get_results(db, session_id)

@router.get("/assessments/{session_id}/result", response_model=AssessmentResultResponse)
@router.get("/assessment/session/{session_id}/results", response_model=AssessmentResultResponse)
def get_assessment_results(
    session_id: uuid.UUID,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Get full transcript, predicted preparation category, and recommended resources."""
    return assessment_service.get_results(db, session_id)


# ── Dynamic Multi-Topic Diagnostic Assessment (Onboarding Flow) ──────────

from app.schemas.assessment import (
    DiagnosticGenerateRequest,
    DiagnosticGenerateResponse,
    DiagnosticAnswerRequest,
    DiagnosticAnswerResponse
)

@router.post("/assessments/generate-diagnostic", response_model=DiagnosticGenerateResponse, status_code=status.HTTP_201_CREATED)
@router.post("/assessment/generate-diagnostic", response_model=DiagnosticGenerateResponse, status_code=status.HTTP_201_CREATED)
def generate_diagnostic(
    req: DiagnosticGenerateRequest,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Generate dynamic diagnostic self-assessment questions from curriculum using Gemini or Heuristic Engine."""
    return assessment_service.create_diagnostic_session(
        db=db,
        student_id=current_user.id,
        exam_id=req.exam_id,
        topic_ids=req.topic_ids
    )

@router.post("/assessments/{session_id}/answer", response_model=DiagnosticAnswerResponse)
@router.post("/assessment/{session_id}/answer", response_model=DiagnosticAnswerResponse)
@router.post("/assessments/submit-diagnostic-answer", response_model=DiagnosticAnswerResponse)
def answer_diagnostic_question(
    session_id: Optional[uuid.UUID] = None,
    req: Optional[DiagnosticAnswerRequest] = None,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Record a familiarity score response, progress turn, or finalize category evaluation."""
    if not req:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Answer payload is required")
    
    if not session_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="session_id is required in path")

    return assessment_service.submit_diagnostic_answer(
        db=db,
        session_id=session_id,
        student_id=current_user.id,
        question_id=req.question_id,
        knowledge_level=req.knowledge_level,
        knowledge_label=req.knowledge_label
    )

