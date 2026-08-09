from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Optional
import uuid

from app.api.deps import get_db, get_current_user
from app.models.student import Student

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/overview")
def get_analytics_overview(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Fetch high-level learning analytics overview and AI insights (JWT Protected)."""
    return {
        "study_consistency_score": 92,
        "average_accuracy": 78,
        "total_practice_attempted": 186,
        "correct_attempts": 145,
        "difficulty_distribution": [
            { "label": "Easy", "count": 70, "accuracy": 88, "color": "#10B981" },
            { "label": "Medium", "count": 80, "accuracy": 76, "color": "#3B82F6" },
            { "label": "Hard", "count": 36, "accuracy": 64, "color": "#F59E0B" }
        ],
        "monthly_trend": [
            { "month": "Week 1", "progress": 42, "hours": 22 },
            { "month": "Week 2", "progress": 50, "hours": 28 },
            { "month": "Week 3", "progress": 58, "hours": 34 },
            { "month": "Week 4", "progress": 68, "hours": 42 }
        ],
        "ai_insights": [
            {
                "id": "ins_1",
                "type": "STRENGTH",
                "title": "High Consistency on Weekends",
                "description": "Your peak study throughput occurs on Saturday with an average of 6.0 hours logged and 91% accuracy."
            },
            {
                "id": "ins_2",
                "type": "FOCUS",
                "title": "Attention Needed: Computer Networks",
                "description": "Subnetting accuracy is currently 45%. Spending 90 minutes on CIDR mask calculations will boost score predictions by +4 marks."
            },
            {
                "id": "ins_3",
                "type": "MILESTONE",
                "title": "7-Day Study Streak Active!",
                "description": "You have logged at least 3 study hours every day for a full week. Keep this momentum to stay ahead of target schedule."
            }
        ]
    }

@router.get("/study-activity")
def get_study_activity(current_user: Student = Depends(get_current_user)):
    """Fetch weekly study activity (JWT Protected)."""
    return {
        "weekly_hours": [4.5, 5.0, 3.5, 6.0, 4.0, 7.0, 5.5],
        "days": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    }

@router.get("/subject-performance")
def get_subject_performance(current_user: Student = Depends(get_current_user)):
    """Fetch subject-wise performance metrics (JWT Protected)."""
    return [
        { "subject": "DBMS", "accuracy": 85, "topics_covered": 8 },
        { "subject": "Programming & DS", "accuracy": 82, "topics_covered": 10 },
        { "subject": "Digital Logic", "accuracy": 80, "topics_covered": 5 },
        { "subject": "Operating Systems", "accuracy": 58, "topics_covered": 6 },
        { "subject": "Computer Networks", "accuracy": 46, "topics_covered": 4 },
        { "subject": "Algorithms", "accuracy": 62, "topics_covered": 7 }
    ]

@router.get("/difficulty-distribution")
def get_difficulty_distribution(current_user: Student = Depends(get_current_user)):
    """Fetch question difficulty breakdown (JWT Protected)."""
    return [
        { "label": "Easy", "count": 70, "accuracy": 88 },
        { "label": "Medium", "count": 80, "accuracy": 76 },
        { "label": "Hard", "count": 36, "accuracy": 64 }
    ]

@router.get("/completion-trend")
def get_completion_trend(current_user: Student = Depends(get_current_user)):
    """Fetch syllabus completion trend (JWT Protected)."""
    return [
        { "period": "Week 1", "percentage": 42 },
        { "period": "Week 2", "percentage": 50 },
        { "period": "Week 3", "percentage": 58 },
        { "period": "Week 4", "percentage": 68 }
    ]
