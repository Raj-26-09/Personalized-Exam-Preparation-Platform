from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.models.student import Student
from app.models.topic import Topic

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("")
def get_dashboard_overview(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Consolidated dashboard overview API for student portal (JWT Protected)."""
    full_name = current_user.full_name or "Alex Sharma"
    category = "INTERMEDIATE"

    # Primary recommended topic
    os_topic = db.query(Topic).filter(Topic.name.like("%Process%")).first() or db.query(Topic).first()
    rec_topic_id = str(os_topic.id) if os_topic else "top_os_01"
    rec_topic_title = os_topic.name if os_topic else "Process Scheduling & CPU Management"
    rec_subject_name = os_topic.subject.name if (os_topic and os_topic.subject) else "Operating Systems"

    return {
        "greeting": f"Good morning, {full_name.split(' ')[0]} 👋",
        "student_name": full_name,
        "target_exam": current_user.selected_exam or "GATE CSE 2026",
        "preparation_category": category,
        "metrics": {
            "overall_completion_percentage": 68,
            "topics_completed": 24,
            "total_topics": 42,
            "study_hours_total": 42,
            "current_streak_days": 7,
            "practice_questions_solved": 186,
            "practice_accuracy": 78,
            "pending_topics": 18
        },
        "recommended_next": {
            "topic_id": rec_topic_id,
            "topic_title": rec_topic_title,
            "subject_name": rec_subject_name,
            "estimated_time": "90 mins",
            "reason": "High GATE mark frequency. Master Gantt chart numerical calculations to secure +4 score advantage.",
            "prerequisite_text": "Prerequisites Met: Basic OS Concepts",
            "difficulty": "Medium"
        },
        "progress_trend": [
            { "month": "Week 1", "progress": 42, "hours": 22 },
            { "month": "Week 2", "progress": 50, "hours": 28 },
            { "month": "Week 3", "progress": 58, "hours": 34 },
            { "month": "Week 4", "progress": 68, "hours": 42 }
        ],
        "subject_mastery": [
            { "name": "DBMS", "progress": 83 },
            { "name": "Programming & Data Structures", "progress": 74 },
            { "name": "Operating Systems", "progress": 58 },
            { "name": "Computer Networks", "progress": 46 }
        ],
        "todays_plan": [
            { "id": "t1", "title": "DBMS: Normalization & BCNF", "time_slot": "09:00 AM", "duration_minutes": 60, "priority": "HIGH", "completed": True },
            { "id": "t2", "title": "OS: CPU Scheduling Gantt Charts", "time_slot": "11:30 AM", "duration_minutes": 90, "priority": "HIGH", "completed": False },
            { "id": "t3", "title": "Algorithms: Graph Dijkstra Practice", "time_slot": "05:00 PM", "duration_minutes": 60, "priority": "MEDIUM", "completed": False }
        ]
    }
