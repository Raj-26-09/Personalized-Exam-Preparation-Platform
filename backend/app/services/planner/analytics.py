from sqlalchemy.orm import Session
from fastapi import HTTPException
import uuid
from typing import Dict, Any

from app.models.planner import StudyProgress
from app.models.assessment import AdaptiveAssessment
from app.services.planner.progress_tracker import get_overall_progress

def get_analytics(db: Session, student_id: uuid.UUID):
    progresses = db.query(StudyProgress).filter(StudyProgress.student_id == student_id).all()
    
    total_hours = sum(p.total_time_spent for p in progresses)
    active_days = len(set(p.last_studied.date() for p in progresses if p.last_studied))
    
    avg_study_hours = (total_hours / active_days) if active_days > 0 else 0.0
    study_streak = active_days
    
    assessments = db.query(AdaptiveAssessment)\
        .filter(AdaptiveAssessment.student_id == student_id)\
        .filter(AdaptiveAssessment.status == "completed")\
        .order_by(AdaptiveAssessment.completed_at.asc())\
        .all()
        
    assessment_history = []
    strongest_topics = []
    weakest_topics = []
    
    for a in assessments:
        assessment_history.append({
            "assessment_id": str(a.id),
            "score": a.score,
            "percentage": a.percentage,
            "category": a.category,
            "completed_at": a.completed_at.isoformat() if a.completed_at else None
        })
        
    if assessments:
        latest = assessments[-1]
        ta = latest.topic_analysis or {}
        strongest_topics = []
        for x in ta.get("strengths", []):
            try:
                strongest_topics.append(uuid.UUID(str(x)))
            except (ValueError, TypeError):
                strongest_topics.append(uuid.uuid5(uuid.NAMESPACE_OID, str(x)))

        weakest_topics = []
        for x in ta.get("weak_topics", []):
            try:
                weakest_topics.append(uuid.UUID(str(x)))
            except (ValueError, TypeError):
                weakest_topics.append(uuid.uuid5(uuid.NAMESPACE_OID, str(x)))

        
    overall_prog = get_overall_progress(db, student_id)
    
    return {
        "study_streak": study_streak,
        "average_study_hours": avg_study_hours,
        "strongest_topics": strongest_topics,
        "weakest_topics": weakest_topics,
        "recommendation_completion": overall_prog["overall_completion_percentage"],
        "assessment_history": assessment_history
    }
