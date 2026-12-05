from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional, List, Dict
from datetime import datetime, timezone, timedelta
import uuid

from app.api.deps import get_db, get_current_user_or_demo
from app.models.student import Student
from app.models.practice import PracticeAttempt
from app.models.question import Question
from app.models.subject import Subject
from app.models.topic import Topic
from app.models.planner import StudyProgress, StudySession

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/overview")
def get_analytics_overview(
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Fetch 100% real high-level learning analytics overview and dynamic insights."""
    student_id = current_user.id
    now = datetime.now(timezone.utc)

    # 1. Practice Attempts & Overall Accuracy
    attempts = db.query(PracticeAttempt).filter(PracticeAttempt.student_id == student_id).all()
    total_attempted = len(attempts)
    correct_attempts = sum(1 for a in attempts if a.is_correct)
    avg_accuracy = round((correct_attempts / total_attempted * 100), 1) if total_attempted > 0 else 0.0

    # 2. Real Difficulty Breakdown from Attempts
    diff_counts = {
        "Easy": {"count": 0, "correct": 0},
        "Medium": {"count": 0, "correct": 0},
        "Hard": {"count": 0, "correct": 0}
    }
    for a in attempts:
        diff = "Medium"
        if a.question_id:
            q = db.query(Question).filter(Question.id == a.question_id).first()
            if q and q.difficulty in diff_counts:
                diff = q.difficulty
        diff_counts[diff]["count"] += 1
        if a.is_correct:
            diff_counts[diff]["correct"] += 1

    difficulty_distribution = []
    colors = {"Easy": "#10B981", "Medium": "#3B82F6", "Hard": "#F59E0B"}
    for diff, data in diff_counts.items():
        cnt = data["count"]
        acc = round((data["correct"] / cnt * 100), 1) if cnt > 0 else 0.0
        difficulty_distribution.append({
            "label": diff,
            "count": cnt,
            "accuracy": acc,
            "color": colors.get(diff, "#3B82F6")
        })

    # 3. Real Study Consistency Score (active days in last 30 days)
    progress_records = db.query(StudyProgress).filter(StudyProgress.student_id == student_id).all()
    cutoff_30d = now - timedelta(days=30)
    
    active_days_30d = set()
    for a in attempts:
        if a.created_at and a.created_at >= cutoff_30d:
            active_days_30d.add(a.created_at.date())
    for p in progress_records:
        if p.last_studied and p.last_studied >= cutoff_30d:
            active_days_30d.add(p.last_studied.date())

    study_consistency_score = round(min(100.0, (len(active_days_30d) / 30.0) * 100.0), 1) if active_days_30d else 0.0

    # 4. Real 4-Week Progress Trend
    total_topics = db.query(Topic).count() or 0
    monthly_trend = []
    for i in range(3, -1, -1):
        week_end = now - timedelta(days=i * 7)
        week_done = sum(1 for p in progress_records if (p.last_studied or p.created_at) and (p.last_studied or p.created_at) <= week_end and p.completion_percentage >= 100.0)
        week_pct = round((week_done / total_topics * 100), 1) if total_topics > 0 else 0.0
        week_hours = round(sum(p.total_time_spent for p in progress_records if (p.last_studied or p.created_at) and (p.last_studied or p.created_at) <= week_end), 1)
        monthly_trend.append({
            "month": f"Week {4 - i}",
            "progress": week_pct,
            "hours": week_hours
        })

    # 5. Real Dynamic Insights Generated from Actual Data
    ai_insights = []
    if total_attempted == 0:
        ai_insights.append({
            "id": "ins_start",
            "type": "FOCUS",
            "title": "Start Practice Sessions",
            "description": "Begin with Core CS practice problems or an initial diagnostic test to generate personalized performance analytics."
        })
        ai_insights.append({
            "id": "ins_syllabus",
            "type": "STRENGTH",
            "title": f"Complete Syllabus Mapped ({total_topics} Topics)",
            "description": f"All {total_topics} GATE CSE curriculum topics are loaded and ready for systematic study and tracking."
        })
    else:
        ai_insights.append({
            "id": "ins_accuracy",
            "type": "STRENGTH" if avg_accuracy >= 65 else "FOCUS",
            "title": f"Practice Accuracy: {avg_accuracy}%",
            "description": f"You have solved {total_attempted} problems with {correct_attempts} correct answers. Focus on medium and hard difficulties to deepen conceptual mastery."
        })
        if len(active_days_30d) > 0:
            ai_insights.append({
                "id": "ins_streak",
                "type": "MILESTONE",
                "title": f"{len(active_days_30d)} Active Study Days in Last Month",
                "description": f"Consistency score is at {study_consistency_score}%. Regular daily problem-solving significantly boosts retention."
            })
        ai_insights.append({
            "id": "ins_recommend",
            "type": "FOCUS",
            "title": "Recommended Next Steps",
            "description": "Target your lowest accuracy subjects during upcoming study sessions to balance score distribution across all exam sections."
        })

    return {
        "study_consistency_score": study_consistency_score,
        "average_accuracy": avg_accuracy,
        "total_practice_attempted": total_attempted,
        "correct_attempts": correct_attempts,
        "difficulty_distribution": difficulty_distribution,
        "monthly_trend": monthly_trend,
        "ai_insights": ai_insights
    }

@router.get("/study-activity")
def get_study_activity(
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Fetch real weekly study activity aggregated by day of week."""
    student_id = current_user.id
    now = datetime.now(timezone.utc)
    week_start = now - timedelta(days=now.weekday())  # Monday of this week

    progress_records = db.query(StudyProgress).filter(
        StudyProgress.student_id == student_id,
        StudyProgress.last_studied >= week_start
    ).all()

    day_hours = [0.0] * 7
    for p in progress_records:
        if p.last_studied:
            idx = p.last_studied.weekday()
            if 0 <= idx < 7:
                day_hours[idx] += round(p.total_time_spent, 1)

    return {
        "weekly_hours": [round(h, 1) for h in day_hours],
        "days": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    }

@router.get("/subject-performance")
def get_subject_performance(
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Fetch real subject-wise performance calculated from student attempts and progress."""
    student_id = current_user.id
    subjects = db.query(Subject).all()
    attempts = db.query(PracticeAttempt).filter(PracticeAttempt.student_id == student_id).all()
    progress_records = db.query(StudyProgress).filter(StudyProgress.student_id == student_id).all()
    progress_map = {p.topic_id: p.completion_percentage for p in progress_records}

    result = []
    for s in subjects:
        s_topic_ids = {t.id for t in s.topics} if s.topics else set()
        s_attempts = [a for a in attempts if a.topic_id in s_topic_ids]
        cnt = len(s_attempts)
        correct = sum(1 for a in s_attempts if a.is_correct)
        acc = round((correct / cnt * 100), 1) if cnt > 0 else 0.0
        covered = sum(1 for t in (s.topics or []) if progress_map.get(t.id, 0.0) >= 100.0)

        result.append({
            "subject": s.name,
            "accuracy": acc,
            "topics_covered": covered,
            "total_topics": len(s.topics) if s.topics else 0
        })

    return result

@router.get("/difficulty-distribution")
def get_difficulty_distribution(
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Fetch real question difficulty breakdown."""
    overview = get_analytics_overview(current_user, db)
    return overview["difficulty_distribution"]

@router.get("/completion-trend")
def get_completion_trend(
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Fetch real syllabus completion trend over 4 weeks."""
    overview = get_analytics_overview(current_user, db)
    return [
        {"period": item["month"], "percentage": item["progress"]}
        for item in overview.get("monthly_trend", [])
    ]
