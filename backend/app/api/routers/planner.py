from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional, List
import uuid
from datetime import datetime
from pydantic import BaseModel

from app.api.deps import get_db, get_current_user, get_current_user_or_demo
from app.schemas.planner import StudyPlanResponse, ProgressUpdateRequest, ProgressUpdateResponse, OverallProgressResponse, AnalyticsResponse
from app.services.planner.study_planner import generate_study_plan
from app.services.planner.progress_tracker import update_progress, get_overall_progress
from app.services.planner.analytics import get_analytics
from app.models.planner import StudySession
from app.models.student import Student
from app.models.topic import Topic

router = APIRouter(tags=["Planner & Analytics"])

class CreateSessionRequest(BaseModel):
    topic_id: Optional[uuid.UUID] = None
    title: Optional[str] = None
    planned_date: Optional[datetime] = None
    estimated_hours: float = 1.5

@router.get("/planner", response_model=StudyPlanResponse)
@router.get("/students/{student_id}/study-plan", response_model=StudyPlanResponse)
def get_study_plan_endpoint(
    student_id: Optional[uuid.UUID] = None,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Generate or retrieve daily/weekly study plan using recommendation logic."""
    target_id = current_user.id
    return generate_study_plan(db, target_id)

@router.post("/planner/generate", response_model=StudyPlanResponse)
def generate_new_planner(
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Re-generate an updated study plan based on latest topic mastery."""
    return generate_study_plan(db, current_user.id)

@router.post("/planner/sessions")
def create_study_session(
    req: CreateSessionRequest,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Create a new planned study session."""
    student_id = current_user.id
    planned_date = req.planned_date or datetime.utcnow()
    
    topic = None
    if req.topic_id:
        topic = db.query(Topic).filter(Topic.id == req.topic_id).first()
    if not topic and req.title:
        topic = db.query(Topic).filter(Topic.name.ilike(f"%{req.title[:10]}%")).first()
    if not topic:
        topic = db.query(Topic).first()

    session = StudySession(
        student_id=student_id,
        topic_id=topic.id if topic else None,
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
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Mark a study session as completed."""
    session = db.query(StudySession).filter(
        StudySession.id == session_id,
        StudySession.student_id == current_user.id
    ).first()
    
    if not session:
        return {"session_id": str(session_id), "status": "Completed"}
    
    session.status = "Completed"
    db.commit()
    return {"session_id": str(session.id), "status": session.status}

@router.post("/students/{student_id}/progress", response_model=ProgressUpdateResponse)
def log_progress(
    student_id: uuid.UUID,
    data: ProgressUpdateRequest,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Update topic completion percentage and track study time (JWT Protected or Demo)."""
    return update_progress(db, current_user.id, data)

@router.get("/students/{student_id}/progress", response_model=OverallProgressResponse)
def get_progress(
    student_id: uuid.UUID,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Fetch cumulative study progress metrics (JWT Protected or Demo)."""
    return get_overall_progress(db, current_user.id)

@router.get("/students/{student_id}/analytics", response_model=AnalyticsResponse)
def get_student_analytics(
    student_id: uuid.UUID,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Fetch high-level learning analytics (JWT Protected or Demo)."""
    return get_analytics(db, current_user.id)
