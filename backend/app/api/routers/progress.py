from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
from pydantic import BaseModel

from app.api.deps import get_db, get_current_user, get_current_user_or_demo
from app.models.subject import Subject
from app.models.topic import Topic
from app.models.planner import StudyProgress
from app.models.student import Student

router = APIRouter(prefix="/progress", tags=["Progress Tracking"])

class TopicProgressRequest(BaseModel):
    completion_percentage: float = 100.0
    time_spent_hours: Optional[float] = 1.0

@router.get("")
def get_overall_progress_metrics(
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Fetch real cumulative study progress metrics."""
    student_id = current_user.id
    progress_records = db.query(StudyProgress).filter(StudyProgress.student_id == student_id).all()

    total_topics = db.query(Topic).count() or 0
    completed_topics = sum(1 for p in progress_records if p.completion_percentage >= 100.0)
    overall_percentage = round((completed_topics / total_topics * 100), 1) if total_topics > 0 else 0.0
    study_hours_total = round(sum(p.total_time_spent for p in progress_records), 1)

    activity_dates = set(p.last_studied.date() for p in progress_records if p.last_studied)
    streak_days = len(activity_dates)

    return {
        "overall_percentage": overall_percentage,
        "topics_completed": completed_topics,
        "total_topics": total_topics,
        "study_hours_total": study_hours_total,
        "current_streak_days": streak_days,
        "pending_topics": max(0, total_topics - completed_topics)
    }

@router.get("/subjects")
def get_subject_progress(
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Fetch real subject-wise completion percentages calculated from topic progress."""
    student_id = current_user.id
    subjects = db.query(Subject).all()
    progress_records = db.query(StudyProgress).filter(StudyProgress.student_id == student_id).all()
    progress_map = {p.topic_id: p.completion_percentage for p in progress_records}
    
    result = []
    for s in subjects:
        topic_count = len(s.topics) if s.topics else 0
        if topic_count > 0:
            total_topic_pct = sum(progress_map.get(t.id, 0.0) for t in s.topics)
            calc_pct = round(total_topic_pct / topic_count, 1)
        else:
            calc_pct = 0.0
            
        result.append({
            "id": str(s.id),
            "subject_name": s.name,
            "topic_count": topic_count,
            "progress_percentage": calc_pct,
            "status": "Completed" if calc_pct >= 100 else ("In Progress" if calc_pct > 0 else "Upcoming")
        })
    return result

@router.get("/topics")
def get_topic_progress_list(
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Fetch topic completion status list (JWT Protected or Demo)."""
    student_id = current_user.id
    records = db.query(StudyProgress).filter(StudyProgress.student_id == student_id).all()
    
    return [
        {
            "topic_id": str(r.topic_id),
            "completion_percentage": r.completion_percentage,
            "total_time_spent": r.total_time_spent,
            "revision_count": r.revision_count
        }
        for r in records
    ]

@router.post("/topics/{topic_id}")
def update_topic_progress(
    topic_id: uuid.UUID,
    data: TopicProgressRequest,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Update topic completion percentage and track study time (JWT Protected)."""
    student_id = current_user.id
    progress = db.query(StudyProgress).filter(
        StudyProgress.student_id == student_id,
        StudyProgress.topic_id == topic_id
    ).first()

    if not progress:
        progress = StudyProgress(
            student_id=student_id,
            topic_id=topic_id,
            completion_percentage=data.completion_percentage,
            total_time_spent=data.time_spent_hours or 0.0
        )
        db.add(progress)
    else:
        progress.completion_percentage = data.completion_percentage
        if data.time_spent_hours:
            progress.total_time_spent += data.time_spent_hours

    db.commit()
    return {
        "status": "success",
        "topic_id": str(topic_id),
        "completion_percentage": progress.completion_percentage
    }
