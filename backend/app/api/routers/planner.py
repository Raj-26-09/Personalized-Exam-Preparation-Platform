from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import uuid

from app.api.deps import get_db
from app.schemas.planner import StudyPlanResponse, ProgressUpdateRequest, ProgressUpdateResponse, OverallProgressResponse, AnalyticsResponse
from app.services.planner.study_planner import generate_study_plan
from app.services.planner.progress_tracker import update_progress, get_overall_progress
from app.services.planner.analytics import get_analytics

router = APIRouter(tags=["Planner & Analytics"])

@router.get("/students/{student_id}/study-plan", response_model=StudyPlanResponse)
def get_study_plan(student_id: uuid.UUID, db: Session = Depends(get_db)):
    """Generate a daily/weekly study plan using recommendation logic."""
    return generate_study_plan(db, student_id)

@router.post("/students/{student_id}/progress", response_model=ProgressUpdateResponse)
def log_progress(student_id: uuid.UUID, data: ProgressUpdateRequest, db: Session = Depends(get_db)):
    """Update topic completion percentage and track study time."""
    return update_progress(db, student_id, data)

@router.get("/students/{student_id}/progress", response_model=OverallProgressResponse)
def get_progress(student_id: uuid.UUID, db: Session = Depends(get_db)):
    """Fetch cumulative study progress metrics."""
    return get_overall_progress(db, student_id)

@router.get("/students/{student_id}/analytics", response_model=AnalyticsResponse)
def get_student_analytics(student_id: uuid.UUID, db: Session = Depends(get_db)):
    """Fetch high-level learning analytics."""
    return get_analytics(db, student_id)
