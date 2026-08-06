from sqlalchemy.orm import Session
from fastapi import HTTPException
import uuid
from typing import Dict, Any

from app.models.planner import StudyProgress
from app.models.assessment import AssessmentSession
from app.services.planner.progress_tracker import get_overall_progress

def get_analytics(db: Session, student_id: uuid.UUID):
    progresses = db.query(StudyProgress).filter(StudyProgress.student_id == student_id).all()
    
    total_hours = sum(p.total_time_spent for p in progresses)
    active_days = len(set(p.last_studied.date() for p in progresses if p.last_studied))
    
    avg_study_hours = (total_hours / active_days) if active_days > 0 else 0.0
    study_streak = active_days
    
    sessions = db.query(AssessmentSession)\
        .filter(AssessmentSession.student_id == student_id)\
        .filter(AssessmentSession.status == "completed")\
        .order_by(AssessmentSession.completed_at.asc())\
        .all()
        
    assessment_history = []
    strongest_topics = []
    weakest_topics = []
    
    for s in sessions:
        assessment_history.append({
            "session_id": str(s.id),
            "topic_id": str(s.topic_id),
            "predicted_level": s.predicted_level,
            "completed_at": s.completed_at.isoformat() if s.completed_at else None
        })
        
        if s.predicted_level == "Advanced":
            strongest_topics.append(s.topic_id)
        elif s.predicted_level == "Beginner":
            weakest_topics.append(s.topic_id)

    # Dedup
    strongest_topics = list(set(strongest_topics))
    weakest_topics = list(set(weakest_topics))
        
    overall_prog = get_overall_progress(db, student_id)
    
    return {
        "study_streak": study_streak,
        "average_study_hours": avg_study_hours,
        "strongest_topics": strongest_topics,
        "weakest_topics": weakest_topics,
        "recommendation_completion": overall_prog["overall_completion_percentage"],
        "assessment_history": assessment_history
    }
