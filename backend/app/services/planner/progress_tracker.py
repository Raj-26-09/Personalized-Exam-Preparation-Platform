from sqlalchemy.orm import Session
from fastapi import HTTPException
import uuid
from datetime import datetime

from app.models.planner import StudyProgress, StudySession
from app.schemas.planner import ProgressUpdateRequest
from app.services.recommendation.recommendation_engine import RecommendationEngine

def update_progress(db: Session, student_id: uuid.UUID, data: ProgressUpdateRequest):
    progress = db.query(StudyProgress).filter(
        StudyProgress.student_id == student_id,
        StudyProgress.topic_id == data.topic_id
    ).first()
    
    if not progress:
        progress = StudyProgress(
            student_id=student_id,
            topic_id=data.topic_id,
            completion_percentage=0.0,
            total_time_spent=0.0,
            revision_count=0
        )
        db.add(progress)
        
    progress.total_time_spent += data.study_time_hours
    progress.completion_percentage = data.completion_percentage
    progress.last_studied = datetime.utcnow()
    
    if data.completion_percentage >= 100.0:
        progress.revision_count += 1
        
    # Update related study sessions
    sessions = db.query(StudySession).filter(
        StudySession.student_id == student_id,
        StudySession.topic_id == data.topic_id,
        StudySession.status.in_(["Pending", "In Progress"])
    ).all()
    
    for s in sessions:
        s.status = data.status
        
    db.commit()
    db.refresh(progress)
    return progress

def get_overall_progress(db: Session, student_id: uuid.UUID):
    engine = RecommendationEngine()
    try:
        rec = engine.get_recommendations(db, student_id)
        study_plan = rec.get("study_plan", [])
        total_rec_topics = len(study_plan)
        rec_topic_ids = []
        for x in study_plan:
            try:
                rec_topic_ids.append(uuid.UUID(str(x["topic_id"])))
            except (ValueError, TypeError):
                rec_topic_ids.append(uuid.uuid5(uuid.NAMESPACE_OID, str(x["topic_id"])))

    except HTTPException:
        total_rec_topics = 0
        rec_topic_ids = []
        
    progresses = db.query(StudyProgress).filter(StudyProgress.student_id == student_id).all()
    
    completed_topics = []
    total_study_hours = 0.0
    
    for p in progresses:
        total_study_hours += p.total_time_spent
        if p.completion_percentage >= 100.0:
            completed_topics.append(p.topic_id)
            
    pending_topics = [tid for tid in rec_topic_ids if tid not in completed_topics]
    
    overall_percentage = (len(completed_topics) / total_rec_topics * 100.0) if total_rec_topics > 0 else 0.0
    
    est_remaining = float(len(pending_topics))
    
    return {
        "overall_completion_percentage": overall_percentage,
        "completed_topics": completed_topics,
        "pending_topics": pending_topics,
        "estimated_remaining_days": est_remaining,
        "total_study_hours": total_study_hours
    }
