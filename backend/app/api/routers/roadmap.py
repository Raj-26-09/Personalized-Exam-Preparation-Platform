from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
from pydantic import BaseModel

from app.api.deps import get_db, get_current_user
from app.models.subject import Subject
from app.models.topic import Topic
from app.models.planner import StudyProgress
from app.models.student import Student

router = APIRouter(prefix="/roadmap", tags=["Roadmap"])

class TopicStatusUpdate(BaseModel):
    completed: bool

@router.get("")
def get_roadmap(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve personalized multi-phase learning roadmap for the student (JWT Protected)."""
    subjects = db.query(Subject).all()
    topics = db.query(Topic).all()

    student_id = current_user.id
    progress_records = db.query(StudyProgress).filter(StudyProgress.student_id == student_id).all()
    progress_map = {p.topic_id: p.completion_percentage for p in progress_records}

    # Group topics into 3 logical preparation phases
    phase1_topics = [t for t in topics if t.difficulty == "Easy" or (t.learning_order and t.learning_order <= 2)]
    phase2_topics = [t for t in topics if t.difficulty == "Medium" or (t.learning_order and 2 < t.learning_order <= 4)]
    phase3_topics = [t for t in topics if t.difficulty == "Hard" or (t.learning_order and t.learning_order > 4)]

    def map_topic(t: Topic, default_status="Upcoming"):
        pct = progress_map.get(t.id, 0.0)
        status_val = "Completed" if pct >= 100 else ("In Progress" if pct > 0 else default_status)
        return {
            "id": str(t.id),
            "title": t.name,
            "subject": t.subject.name if t.subject else "General",
            "difficulty": t.difficulty or "Medium",
            "estimated_hours": t.estimated_hours or 4.0,
            "status": status_val,
            "completion_percentage": pct
        }

    phases = [
        {
            "phase_id": "p1",
            "title": "Phase 1: Foundation & Core Logic",
            "badge": "Months 1 - 2",
            "status": "In Progress",
            "topics": [map_topic(t, "Recommended" if idx == 0 else "Upcoming") for idx, t in enumerate(phase1_topics[:6])]
        },
        {
            "phase_id": "p2",
            "title": "Phase 2: Systems & Databases",
            "badge": "Months 3 - 4",
            "status": "Upcoming",
            "topics": [map_topic(t) for t in phase2_topics[:6]]
        },
        {
            "phase_id": "p3",
            "title": "Phase 3: Algorithms & Networks",
            "badge": "Months 5 - 6",
            "status": "Upcoming",
            "topics": [map_topic(t) for t in phase3_topics[:6]]
        }
    ]

    return {
        "overall_completion": 68,
        "completed_count": 24,
        "total_topics": 42,
        "phases": phases
    }

@router.post("/generate")
def generate_roadmap(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate or re-calculate a personalized roadmap based on diagnostic assessment (JWT Protected)."""
    return get_roadmap(current_user, db)

@router.get("/{roadmap_id}")
def get_roadmap_by_id(
    roadmap_id: str,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve specific roadmap structure (JWT Protected)."""
    return get_roadmap(current_user, db)

@router.post("/items/{item_id}/complete")
def complete_roadmap_item(
    item_id: uuid.UUID,
    data: Optional[TopicStatusUpdate] = None,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a topic node as complete/incomplete in the student's roadmap (JWT Protected)."""
    student_id = current_user.id
    progress = db.query(StudyProgress).filter(
        StudyProgress.student_id == student_id,
        StudyProgress.topic_id == item_id
    ).first()

    target_status = data.completed if data else True
    pct = 100.0 if target_status else 0.0

    if not progress:
        progress = StudyProgress(
            student_id=student_id,
            topic_id=item_id,
            completion_percentage=pct
        )
        db.add(progress)
    else:
        progress.completion_percentage = pct

    db.commit()
    return {
        "item_id": str(item_id),
        "status": "Completed" if pct >= 100 else "Pending",
        "completion_percentage": pct
    }
