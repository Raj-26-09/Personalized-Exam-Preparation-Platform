from sqlalchemy.orm import Session
from fastapi import HTTPException
import uuid
from datetime import datetime, timedelta

from app.models.planner import StudySession
from app.services.recommendation.recommendation_engine import RecommendationEngine

def generate_study_plan(db: Session, student_id: uuid.UUID):
    # Use existing recommendation output
    engine = RecommendationEngine()
    try:
        rec = engine.get_recommendations(db, student_id)
    except HTTPException as e:
        raise e
        
    study_plan = rec.get("study_plan", [])
    
    # Delete pending sessions to regenerate
    db.query(StudySession).filter(
        StudySession.student_id == student_id, 
        StudySession.status == "Pending"
    ).delete()
    
    sessions = []
    current_date = datetime.utcnow()
    
    for item in study_plan:
        tid_raw = item["topic_id"]
        try:
            topic_id = uuid.UUID(str(tid_raw))
        except (ValueError, TypeError):
            topic_id = uuid.uuid5(uuid.NAMESPACE_OID, str(tid_raw))
        
        session = StudySession(
            student_id=student_id,
            topic_id=topic_id,
            planned_date=current_date,
            estimated_hours=float(item.get("estimated_hours", 2.0)),
            status="Pending"
        )
        db.add(session)
        sessions.append({
            "topic_id": topic_id,
            "planned_date": current_date,
            "estimated_hours": float(item.get("estimated_hours", 2.0)),
            "status": "Pending"
        })
        
        # Increment planned_date blindly for MVP (1 topic per day)
        current_date += timedelta(days=1)

        
    db.commit()
    return {"sessions": sessions}
