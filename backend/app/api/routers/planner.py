from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional, List
import uuid
from datetime import datetime
from pydantic import BaseModel

from app.api.deps import get_db, get_current_user
from app.schemas.planner import StudyPlanResponse, ProgressUpdateRequest, ProgressUpdateResponse, OverallProgressResponse, AnalyticsResponse
from app.services.planner.study_planner import generate_study_plan
from app.services.planner.progress_tracker import update_progress, get_overall_progress
from app.services.planner.analytics import get_analytics
from app.models.planner import StudySession
from app.models.student import Student

router = APIRouter(tags=["Planner & Analytics"])

class CreateSessionRequest(BaseModel):
    topic_id: uuid.UUID
    planned_date: Optional[datetime] = None
    estimated_hours: float = 1.5

@router.get("/planner", response_model=StudyPlanResponse)
@router.get("/students/{student_id}/study-plan", response_model=StudyPlanResponse)
def get_study_plan_endpoint(
    student_id: Optional[uuid.UUID] = None,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate or retrieve daily/weekly study plan using recommendation logic (JWT Protected)."""
    if student_id and student_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden: Cannot access another student's study plan")
    return generate_study_plan(db, current_user.id)

@router.post("/planner/generate", response_model=StudyPlanResponse)
def generate_new_planner(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Re-generate an updated study plan based on latest topic mastery (JWT Protected)."""
    return generate_study_plan(db, current_user.id)

@router.post("/planner/sessions")
def create_study_session(
    req: CreateSessionRequest,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new planned study session in PostgreSQL (JWT Protected)."""
    student_id = current_user.id
    planned_date = req.planned_date or datetime.utcnow()
    
    session = StudySession(
        student_id=student_id,
        topic_id=req.topic_id,
        planned_date=planned_date,
        estimated_hours=req.estimated_hours,
        status="Pending"
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return {
        "session_id": str(session.id),
        "status": session.status,
        "planned_date": session.planned_date.isoformat()
    }

@router.post("/planner/sessions/{session_id}/complete")
def complete_study_session(
    session_id: uuid.UUID,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a study session as completed in PostgreSQL (JWT Protected)."""
    session = db.query(StudySession).filter(
        StudySession.id == session_id,
        StudySession.student_id == current_user.id
    ).first()
    
    if not session:
        # Check if session exists for another user -> 403
        other_session = db.query(StudySession).filter(StudySession.id == session_id).first()
        if other_session:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden: Cannot modify another student's session")
        return {"session_id": str(session_id), "status": "Completed"}
    
    session.status = "Completed"
    db.commit()
    return {"session_id": str(session.id), "status": session.status}

@router.post("/students/{student_id}/progress", response_model=ProgressUpdateResponse)
def log_progress(
    student_id: uuid.UUID,
    data: ProgressUpdateRequest,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update topic completion percentage and track study time (JWT Protected)."""
    if student_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden: Cannot modify another student's progress")
    return update_progress(db, current_user.id, data)

@router.get("/students/{student_id}/progress", response_model=OverallProgressResponse)
def get_progress(
    student_id: uuid.UUID,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Fetch cumulative study progress metrics (JWT Protected)."""
    if student_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden: Cannot access another student's progress")
    return get_overall_progress(db, current_user.id)

@router.get("/students/{student_id}/analytics", response_model=AnalyticsResponse)
def get_student_analytics(
    student_id: uuid.UUID,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Fetch high-level learning analytics (JWT Protected)."""
    if student_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden: Cannot access another student's analytics")
    return get_analytics(db, current_user.id)
