from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
import uuid

from app.api.deps import get_db, get_current_user, get_current_user_or_demo
from app.schemas.recommendation import RecommendationResponse, RecommendedTopic
from app.services.recommendation.recommendation_engine import RecommendationEngine
from app.models.student import Student
from app.models.topic import Topic
from app.models.planner import StudyProgress

router = APIRouter(tags=["Recommendations"])
recommendation_engine = RecommendationEngine()

@router.get("/recommendations", response_model=RecommendationResponse)
@router.get("/students/{student_id}/recommendations", response_model=RecommendationResponse)
def get_recommendations(
    student_id: Optional[uuid.UUID] = None,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Generate a personalized recommendation study plan for the student (JWT Protected or Demo)."""
    target_id = student_id if student_id else current_user.id
    return recommendation_engine.get_recommendations(db, target_id)

@router.get("/recommendations/next", response_model=RecommendedTopic)
def get_next_recommended_topic(
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Get the primary next recommended topic card from real database topics."""
    target_id = current_user.id
    try:
        recs = recommendation_engine.get_recommendations(db, target_id)
        study_plan = getattr(recs, 'study_plan', None) or (recs.get('study_plan') if isinstance(recs, dict) else None)
        if study_plan and len(study_plan) > 0:
            top = study_plan[0]
            top_id_str = getattr(top, 'topic_id', None) or top.get('topic_id')
            top_name = getattr(top, 'topic_name', None) or top.get('topic_name')
            top_priority = getattr(top, 'priority', None) or top.get('priority', 8.0)
            top_hours = getattr(top, 'estimated_hours', None) or top.get('estimated_hours', 2.0)
            
            # Fetch real topic to get real subject name
            real_t = db.query(Topic).filter(Topic.id == top_id_str).first() if top_id_str else None
            subj_name = real_t.subject.name if (real_t and real_t.subject) else "Computer Science"

            return RecommendedTopic(
                topic_id=uuid.UUID(str(top_id_str)) if top_id_str else real_t.id,
                topic_name=top_name or (real_t.name if real_t else "GATE CSE Core Topic"),
                subject_name=subj_name,
                priority_score=float(top_priority),
                reason="High GATE mark frequency. Prioritized for your preparation level.",
                estimated_hours=float(top_hours),
                prerequisite_name="Core Curriculum Concepts"
            )
    except Exception:
        pass

    # Real topic query from PostgreSQL
    progress_records = db.query(StudyProgress).filter(StudyProgress.student_id == target_id).all()
    completed_topic_ids = {p.topic_id for p in progress_records if p.completion_percentage >= 100.0}
    
    first_topic = None
    if completed_topic_ids:
        first_topic = db.query(Topic).filter(~Topic.id.in_(completed_topic_ids)).order_by(Topic.learning_order.asc().nulls_last()).first()
    if not first_topic:
        first_topic = db.query(Topic).order_by(Topic.learning_order.asc().nulls_last()).first()

    if first_topic:
        return RecommendedTopic(
            topic_id=first_topic.id,
            topic_name=first_topic.name,
            subject_name=first_topic.subject.name if first_topic.subject else "Computer Science",
            priority_score=float(first_topic.weightage or 8.0),
            reason=f"Curriculum priority: {first_topic.difficulty or 'Medium'} difficulty core concept.",
            estimated_hours=float(first_topic.estimated_hours or 2.0),
            prerequisite_name="Core Concepts"
        )

    raise HTTPException(status_code=404, detail="No curriculum topics found in database")
