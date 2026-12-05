from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, or_, text
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta, timezone
import uuid

from app.api.deps import get_db, get_current_admin
from app.models.student import Student, StudentAssessment, StudentTopicSelection
from app.models.assessment import AssessmentSession
from app.models.planner import StudySession, StudyProgress
from app.models.practice import PracticeAttempt
from app.models.exam import Exam
from app.models.subject import Subject
from app.models.topic import Topic
from app.models.resource import Resource
from app.models.question import Question
from app.models.audit_log import AdminAuditLog

router = APIRouter(prefix="/admin", tags=["Admin"], dependencies=[Depends(get_current_admin)])

def get_student_category(student_id: uuid.UUID, db: Session) -> str:
    """Retrieve predicted category for a student from recent assessment session."""
    session = db.query(AssessmentSession).filter(
        AssessmentSession.student_id == student_id,
        AssessmentSession.predicted_level.isnot(None)
    ).order_by(AssessmentSession.updated_at.desc()).first()
    return session.predicted_level if session and session.predicted_level else "Not Assessed"

def get_student_last_active(student: Student, db: Session) -> datetime:
    """Calculate the most recent activity timestamp across platform events."""
    candidates = [student.updated_at or student.created_at]

    # Latest assessment session
    recent_sess = db.query(func.max(AssessmentSession.updated_at)).filter(
        AssessmentSession.student_id == student.id
    ).scalar()
    if recent_sess:
        candidates.append(recent_sess)

    # Latest study session
    recent_study = db.query(func.max(StudySession.updated_at)).filter(
        StudySession.student_id == student.id
    ).scalar()
    if recent_study:
        candidates.append(recent_study)

    # Latest practice attempt
    recent_attempt = db.query(func.max(PracticeAttempt.created_at)).filter(
        PracticeAttempt.student_id == student.id
    ).scalar()
    if recent_attempt:
        candidates.append(recent_attempt)

    valid_candidates = [c for c in candidates if c is not None]
    return max(valid_candidates) if valid_candidates else student.created_at

# ── 1. Admin Dashboard Overview ──────────────────────────────────────────

@router.get("/dashboard")
def get_admin_dashboard(
    growth_range: Optional[str] = Query("6M", alias="range"),
    db: Session = Depends(get_db)
):
    """Consolidated real-time overview metrics, KPIs, and recent activity for the Admin Portal."""
    valid_ranges = {"7D", "30D", "3M", "6M", "1Y"}
    if not growth_range or growth_range not in valid_ranges:
        growth_range = "6M"
    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    # 1. Total and New Students
    total_students = db.query(Student).filter(Student.role == "student").count()
    new_this_month = db.query(Student).filter(
        Student.role == "student",
        Student.created_at >= month_start
    ).count()

    # 2. Active Students in last 7 and 30 days
    active_7d_ids = set()
    active_30d_ids = set()

    for days, target_set in [(7, active_7d_ids), (30, active_30d_ids)]:
        since = now - timedelta(days=days)
        # From AssessmentSession
        for sid, in db.query(AssessmentSession.student_id).join(
            Student, AssessmentSession.student_id == Student.id
        ).filter(Student.role == "student", AssessmentSession.updated_at >= since).distinct():
            target_set.add(sid)
        # From StudySession
        for sid, in db.query(StudySession.student_id).join(
            Student, StudySession.student_id == Student.id
        ).filter(Student.role == "student", StudySession.updated_at >= since).distinct():
            target_set.add(sid)
        # From PracticeAttempt
        for sid, in db.query(PracticeAttempt.student_id).join(
            Student, PracticeAttempt.student_id == Student.id
        ).filter(Student.role == "student", PracticeAttempt.created_at >= since).distinct():
            target_set.add(sid)
        # From Student updated_at
        for sid, in db.query(Student.id).filter(
            Student.role == "student", Student.updated_at >= since
        ).distinct():
            target_set.add(sid)

    # 3. Completed Onboarding / Diagnostic
    completed_onboarding_count = db.query(AssessmentSession.student_id).join(
        Student, AssessmentSession.student_id == Student.id
    ).filter(
        Student.role == "student",
        AssessmentSession.status == "completed"
    ).distinct().count()

    # 4. Recommendations Generated / Study Sessions
    recommendations_count = db.query(StudySession).join(
        Student, StudySession.student_id == Student.id
    ).filter(Student.role == "student").count()

    # 5. Resources Available
    resources_count = db.query(Resource).filter(Resource.is_active == True).count()

    # 6. Student Category Distribution (Real category per student)
    all_students = db.query(Student).filter(Student.role == "student").all()
    student_category_counts = {"Beginner": 0, "Intermediate": 0, "Advanced": 0, "Not Assessed": 0}

    for s in all_students:
        latest = db.query(AssessmentSession).filter(
            AssessmentSession.student_id == s.id,
            AssessmentSession.predicted_level.isnot(None),
            AssessmentSession.predicted_level != ""
        ).order_by(
            desc(AssessmentSession.updated_at),
            desc(AssessmentSession.created_at)
        ).first()

        if latest and latest.predicted_level:
            norm = latest.predicted_level.capitalize()
            student_category_counts[norm] = student_category_counts.get(norm, 0) + 1
        else:
            student_category_counts["Not Assessed"] += 1

    assessed_count = (
        student_category_counts["Beginner"] + 
        student_category_counts["Intermediate"] + 
        student_category_counts["Advanced"]
    )

    colors = {
        "Intermediate": "#3892ad", 
        "Beginner": "#10B981", 
        "Advanced": "#F59E0B", 
        "Not Assessed": "#64748B"
    }

    # Primary: Assessed students breakdown
    category_distribution = [
        {
            "label": cat,
            "count": student_category_counts[cat],
            "percentage": round((student_category_counts[cat] / assessed_count * 100), 1) if assessed_count > 0 else 0,
            "color": colors.get(cat, "#3892ad")
        }
        for cat in ["Intermediate", "Beginner", "Advanced"]
    ]

    # Full distribution including pending onboarding students
    full_category_distribution = [
        {
            "label": cat,
            "count": student_category_counts[cat],
            "percentage": round((student_category_counts[cat] / total_students * 100), 1) if total_students > 0 else 0,
            "color": colors.get(cat, "#3892ad")
        }
        for cat in ["Intermediate", "Beginner", "Advanced", "Not Assessed"]
    ]

    # Raw assessment sessions test runs breakdown
    raw_cat_query = db.query(
        AssessmentSession.predicted_level,
        func.count(AssessmentSession.id)
    ).join(Student, AssessmentSession.student_id == Student.id).filter(
        Student.role == "student",
        AssessmentSession.predicted_level.isnot(None),
        AssessmentSession.predicted_level != ""
    ).group_by(AssessmentSession.predicted_level).all()

    runs_counts = {"Beginner": 0, "Intermediate": 0, "Advanced": 0}
    for level, cnt in raw_cat_query:
        norm = level.capitalize()
        if norm in runs_counts:
            runs_counts[norm] += cnt

    total_runs = sum(runs_counts.values())
    assessment_runs_distribution = [
        {
            "label": cat,
            "count": runs_counts[cat],
            "percentage": round((runs_counts[cat] / total_runs * 100), 1) if total_runs > 0 else 0,
            "color": colors.get(cat, "#3892ad")
        }
        for cat in ["Intermediate", "Beginner", "Advanced"]
    ]

    # 7. Top Selected Subjects
    top_subj_query = db.query(
        Subject.name,
        func.count(StudySession.id).label("session_count"),
        func.count(func.distinct(StudySession.student_id)).label("student_count")
    ).join(Topic, Topic.subject_id == Subject.id)\
     .join(StudySession, StudySession.topic_id == Topic.id)\
     .join(Student, StudySession.student_id == Student.id)\
     .filter(Student.role == "student")\
     .group_by(Subject.name)\
     .order_by(desc("session_count"))\
     .limit(6).all()

    top_subjects = [
        {
            "subject": row[0],
            "count": row[1],
            "enrolled_students": row[2]
        }
        for row in top_subj_query
    ]

    # 8. Range-Aware Dynamic Student Growth Trend
    growth_trend = []
    if growth_range == "7D":
        for i in range(6, -1, -1):
            day_dt = now - timedelta(days=i)
            day_end = day_dt.replace(hour=23, minute=59, second=59, microsecond=999999)
            cnt = db.query(Student).filter(Student.role == "student", Student.created_at <= day_end).count()
            growth_trend.append({
                "period": day_dt.strftime("%d %b"),
                "month": day_dt.strftime("%d %b"),
                "label": day_dt.strftime("%d %b"),
                "students": cnt,
                "value": cnt
            })
    elif growth_range == "30D":
        for i in range(5, -1, -1):
            dt = now - timedelta(days=i * 5)
            dt_end = dt.replace(hour=23, minute=59, second=59, microsecond=999999)
            cnt = db.query(Student).filter(Student.role == "student", Student.created_at <= dt_end).count()
            growth_trend.append({
                "period": dt.strftime("%d %b"),
                "month": dt.strftime("%d %b"),
                "label": dt.strftime("%d %b"),
                "students": cnt,
                "value": cnt
            })
    else:
        num_months = 3 if growth_range == "3M" else 6 if growth_range == "6M" else 12
        for i in range(num_months - 1, -1, -1):
            target_month = (now.month - 1 - i) % 12 + 1
            year_offset = (now.month - 1 - i) // 12
            target_year = now.year + year_offset
            m_start = datetime(target_year, target_month, 1, tzinfo=timezone.utc)
            if target_month == 12:
                m_end = datetime(target_year + 1, 1, 1, tzinfo=timezone.utc)
            else:
                m_end = datetime(target_year, target_month + 1, 1, tzinfo=timezone.utc)

            cnt = db.query(Student).filter(Student.role == "student", Student.created_at < m_end).count()
            label_text = m_start.strftime("%b %Y")
            growth_trend.append({
                "period": label_text,
                "month": label_text,
                "label": label_text,
                "students": cnt,
                "value": cnt
            })

    # 9. Recent Registered Students
    recent_students_raw = db.query(Student).filter(
        Student.role == "student"
    ).order_by(desc(Student.created_at)).limit(6).all()

    recent_students = []
    for s in recent_students_raw:
        has_completed_onboarding = db.query(AssessmentSession).filter(
            AssessmentSession.student_id == s.id,
            AssessmentSession.status == "completed"
        ).first() is not None

        category = get_student_category(s.id, db)
        last_active = get_student_last_active(s, db)

        recent_students.append({
            "id": str(s.id),
            "full_name": s.full_name or "Unknown Student",
            "email": s.email or "No Email",
            "selected_exam": s.selected_exam or "GATE CSE 2026",
            "college_name": s.college_name,
            "created_at": s.created_at.isoformat() if s.created_at else None,
            "category": category,
            "onboarding_completed": has_completed_onboarding,
            "last_active": last_active.isoformat() if last_active else None
        })

    # 10. Recent Platform Activity
    recent_activities = []

    # Recent assessments
    recent_assessments = db.query(AssessmentSession, Student).join(
        Student, AssessmentSession.student_id == Student.id
    ).filter(
        Student.role == "student",
        AssessmentSession.status == "completed"
    ).order_by(desc(AssessmentSession.updated_at)).limit(4).all()

    for a, s in recent_assessments:
        recent_activities.append({
            "id": f"act_assess_{a.id}",
            "student_name": s.full_name or "Student",
            "student_email": s.email,
            "activity": f"Completed diagnostic assessment ({a.predicted_level or 'Assessed'})",
            "type": "diagnostic",
            "timestamp": a.updated_at.isoformat() if a.updated_at else a.created_at.isoformat()
        })

    # Recent practice attempts
    recent_attempts = db.query(PracticeAttempt, Student).join(
        Student, PracticeAttempt.student_id == Student.id
    ).filter(
        Student.role == "student"
    ).order_by(desc(PracticeAttempt.created_at)).limit(4).all()

    for p, s in recent_attempts:
        status_text = "Correct solution" if p.is_correct else "Incorrect solution"
        recent_activities.append({
            "id": f"act_prac_{p.id}",
            "student_name": s.full_name or "Student",
            "student_email": s.email,
            "activity": f"Attempted practice question ({status_text})",
            "type": "practice",
            "timestamp": p.created_at.isoformat() if p.created_at else None
        })

    # Recent study plans
    recent_study_sessions = db.query(StudySession, Student).join(
        Student, StudySession.student_id == Student.id
    ).filter(
        Student.role == "student"
    ).order_by(desc(StudySession.created_at)).limit(3).all()

    seen_study_students = set()
    for ss, s in recent_study_sessions:
        if s.id not in seen_study_students:
            seen_study_students.add(s.id)
            recent_activities.append({
                "id": f"act_study_{ss.id}",
                "student_name": s.full_name or "Student",
                "student_email": s.email,
                "activity": "Generated personalized GATE CSE study plan",
                "type": "study_plan",
                "timestamp": ss.created_at.isoformat() if ss.created_at else None
            })

    # Recent registrations
    for s in recent_students_raw[:3]:
        recent_activities.append({
            "id": f"act_reg_{s.id}",
            "student_name": s.full_name or "New Student",
            "student_email": s.email,
            "activity": "Registered as a new student",
            "type": "registration",
            "timestamp": s.created_at.isoformat() if s.created_at else None
        })

    # Sort descending by timestamp
    recent_activities = [act for act in recent_activities if act.get("timestamp")]
    recent_activities.sort(key=lambda x: x["timestamp"], reverse=True)
    recent_activities = recent_activities[:8]

    # 11. Platform Health Summary
    health_summary = {
        "api_status": "Healthy",
        "database": "Connected",
        "resources_available": resources_count,
        "curriculum_topics": db.query(Topic).count(),
        "total_exams": db.query(Exam).count(),
        "total_subjects": db.query(Subject).count()
    }

    return {
        "kpi": {
            "total_students": total_students,
            "new_students_this_month": new_this_month,
            "active_students_7d": len(active_7d_ids),
            "active_students_30d": len(active_30d_ids),
            "completed_onboarding": completed_onboarding_count,
            "recommendations_generated": recommendations_count,
            "resources_available": resources_count
        },
        "growth_range": growth_range,
        "student_growth": growth_trend,
        "category_distribution": category_distribution,
        "full_category_distribution": full_category_distribution,
        "total_assessed_students": assessed_count,
        "assessment_runs_distribution": assessment_runs_distribution,
        "total_assessment_runs": total_runs,
        "top_subjects": top_subjects,
        "recent_students": recent_students,
        "recent_activity": recent_activities,
        "health": health_summary
    }

# ── 2. Student Management ────────────────────────────────────────────────

@router.get("/students")
def get_students_list(
    page: int = Query(1, ge=1),
    limit: int = Query(15, ge=1, le=100),
    search: Optional[str] = None,
    category: Optional[str] = None,
    onboarding_status: Optional[str] = None,
    sort_by: Optional[str] = "newest",
    db: Session = Depends(get_db)
):
    """Retrieve paginated student directory with filtering, sorting, and search."""
    query = db.query(Student).filter(Student.role == "student")

    if search:
        search_filter = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Student.full_name.ilike(search_filter),
                Student.email.ilike(search_filter),
                Student.college_name.ilike(search_filter),
                Student.degree.ilike(search_filter),
                Student.selected_exam.ilike(search_filter)
            )
        )

    # Sorting
    if sort_by == "oldest":
        query = query.order_by(Student.created_at.asc())
    elif sort_by == "name":
        query = query.order_by(Student.full_name.asc())
    else:  # newest
        query = query.order_by(desc(Student.created_at))

    all_matching = query.all()

    # In-memory post-filters for calculated fields (category, onboarding status)
    filtered_results = []
    for s in all_matching:
        student_cat = get_student_category(s.id, db)
        is_onboarded = db.query(AssessmentSession).filter(
            AssessmentSession.student_id == s.id,
            AssessmentSession.status == "completed"
        ).first() is not None

        if category and category.lower() != "all":
            if student_cat.lower() != category.lower():
                continue

        if onboarding_status:
            if onboarding_status.lower() == "completed" and not is_onboarded:
                continue
            if onboarding_status.lower() == "pending" and is_onboarded:
                continue

        last_active = get_student_last_active(s, db)
        study_sessions_count = db.query(StudySession).filter(StudySession.student_id == s.id).count()
        practice_count = db.query(PracticeAttempt).filter(PracticeAttempt.student_id == s.id).count()

        filtered_results.append({
            "id": str(s.id),
            "full_name": s.full_name or "Unknown Student",
            "email": s.email or "No Email",
            "profile_picture": s.profile_picture,
            "college_name": s.college_name,
            "degree": s.degree,
            "graduation_year": s.graduation_year,
            "selected_exam": s.selected_exam or "GATE CSE 2026",
            "created_at": s.created_at.isoformat() if s.created_at else None,
            "category": student_cat,
            "onboarding_completed": is_onboarded,
            "study_sessions_count": study_sessions_count,
            "practice_count": practice_count,
            "last_active": last_active.isoformat() if last_active else None
        })

    total_count = len(filtered_results)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_items = filtered_results[start_idx:end_idx]

    return {
        "total": total_count,
        "page": page,
        "limit": limit,
        "total_pages": (total_count + limit - 1) // limit if limit > 0 else 1,
        "students": paginated_items
    }

@router.get("/students/{student_id}")
def get_student_detail(student_id: uuid.UUID, db: Session = Depends(get_db)):
    """Retrieve full read-only monitoring profile for a student."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Record Admin Audit Log for viewing student profile
    try:
        current_admin = db.query(Student).filter(Student.role == "admin").first()
        if current_admin:
            audit = AdminAuditLog(
                admin_id=current_admin.id,
                admin_email=current_admin.email or "admin@example.com",
                action="view_student",
                target_type="student",
                target_id=str(student.id),
                details={"student_name": student.full_name, "student_email": student.email}
            )
            db.add(audit)
            db.commit()
    except Exception:
        db.rollback()

    category = get_student_category(student.id, db)
    last_active = get_student_last_active(student, db)

    # Assessment Sessions
    assessments_raw = db.query(AssessmentSession).filter(
        AssessmentSession.student_id == student.id
    ).order_by(desc(AssessmentSession.updated_at)).all()

    assessment_history = []
    for a in assessments_raw:
        topic_name = a.topic.name if a.topic else "General Diagnostic"
        assessment_history.append({
            "id": str(a.id),
            "topic_id": str(a.topic_id),
            "topic_name": topic_name,
            "status": a.status,
            "predicted_level": a.predicted_level or "In Progress",
            "completed_at": a.completed_at.isoformat() if a.completed_at else None,
            "created_at": a.created_at.isoformat() if a.created_at else None
        })

    # Study Sessions / Recommendations
    study_sessions_raw = db.query(StudySession).filter(
        StudySession.student_id == student.id
    ).order_by(StudySession.planned_date.asc()).all()

    study_sessions = []
    for ss in study_sessions_raw:
        topic_name = ss.topic.name if ss.topic else "Topic"
        subject_name = ss.topic.subject.name if (ss.topic and ss.topic.subject) else "Subject"
        study_sessions.append({
            "id": str(ss.id),
            "topic_name": topic_name,
            "subject_name": subject_name,
            "planned_date": ss.planned_date.isoformat() if ss.planned_date else None,
            "estimated_hours": ss.estimated_hours,
            "status": ss.status
        })

    # Practice Attempts
    attempts_raw = db.query(PracticeAttempt).filter(
        PracticeAttempt.student_id == student.id
    ).order_by(desc(PracticeAttempt.created_at)).all()

    total_attempts = len(attempts_raw)
    correct_attempts = sum(1 for at in attempts_raw if at.is_correct)
    accuracy = round((correct_attempts / total_attempts * 100), 1) if total_attempts > 0 else 0.0

    recent_attempts = []
    for at in attempts_raw[:10]:
        q_text = "Practice Question"
        difficulty = "Medium"
        if at.question_id:
            q = db.query(Question).filter(Question.id == at.question_id).first()
            if q:
                q_text = (q.text[:80] + "...") if q.text and len(q.text) > 80 else (q.text or q_text)
                difficulty = q.difficulty or difficulty

        recent_attempts.append({
            "id": str(at.id),
            "question_summary": q_text,
            "difficulty": difficulty,
            "is_correct": at.is_correct,
            "time_taken_seconds": at.time_taken_seconds,
            "created_at": at.created_at.isoformat() if at.created_at else None
        })

    # Topic selections if any
    topic_selections = [
        {"subject": ts.selected_subject, "topics": ts.selected_topics}
        for ts in student.topic_selections
    ]

    return {
        "profile": {
            "id": str(student.id),
            "full_name": student.full_name or "Unknown Student",
            "email": student.email,
            "role": student.role,
            "college_name": student.college_name,
            "degree": student.degree,
            "graduation_year": student.graduation_year,
            "selected_exam": student.selected_exam or "GATE CSE 2026",
            "profile_picture": student.profile_picture,
            "created_at": student.created_at.isoformat() if student.created_at else None,
            "last_active": last_active.isoformat() if last_active else None,
            "category": category,
            "onboarding_completed": len(assessments_raw) > 0 and any(a.status == "completed" for a in assessments_raw)
        },
        "learning": {
            "assessments": assessment_history,
            "study_sessions": study_sessions,
            "study_sessions_count": len(study_sessions),
            "topic_selections": topic_selections
        },
        "practice": {
            "total_attempts": total_attempts,
            "correct_attempts": correct_attempts,
            "accuracy": accuracy,
            "recent_attempts": recent_attempts
        }
    }

# ── 3. Platform Analytics ────────────────────────────────────────────────

@router.get("/analytics")
def get_platform_analytics(
    time_range: Optional[str] = Query("30D", alias="range"),
    db: Session = Depends(get_db)
):
    """Detailed platform-wide learning and user engagement analytics."""
    valid_ranges = {"7D", "30D", "3M", "6M", "1Y"}
    if not time_range or time_range not in valid_ranges:
        time_range = "30D"
    now = datetime.now(timezone.utc)
    day_mapping = {"7D": 7, "30D": 30, "3M": 90, "6M": 180, "1Y": 365}
    num_days = day_mapping.get(time_range, 30)
    start_date = now - timedelta(days=num_days)

    total_students = db.query(Student).filter(Student.role == "student").count()
    new_in_range = db.query(Student).filter(
        Student.role == "student",
        Student.created_at >= start_date
    ).count()

    # Time series breakdown
    bucket_count = 7 if time_range == "7D" else 10 if time_range == "30D" else 6
    step_days = max(1, num_days // bucket_count)
    trend_data = []

    for i in range(bucket_count):
        b_start = start_date + timedelta(days=i * step_days)
        b_end = b_start + timedelta(days=step_days)
        active_in_bucket = db.query(func.count(Student.id)).filter(
            Student.role == "student",
            Student.created_at <= b_end
        ).scalar() or 0

        trend_data.append({
            "period": b_end.strftime("%d %b") if num_days <= 30 else b_end.strftime("%b %Y"),
            "students": active_in_bucket
        })

    # Subject interest rankings
    subject_ranks = db.query(
        Subject.name,
        func.count(StudySession.id).label("count")
    ).join(Topic, Topic.subject_id == Subject.id)\
     .join(StudySession, StudySession.topic_id == Topic.id)\
     .group_by(Subject.name)\
     .order_by(desc("count")).all()

    total_sessions = sum(row[1] for row in subject_ranks) or 1
    subject_popularity = [
        {
            "name": row[0],
            "count": row[1],
            "percentage": round((row[1] / total_sessions * 100), 1)
        }
        for row in subject_ranks
    ]

    # Real Student Category Breakdown
    all_students_analytics = db.query(Student).filter(Student.role == "student").all()
    st_category_counts = {"Beginner": 0, "Intermediate": 0, "Advanced": 0, "Not Assessed": 0}

    for s in all_students_analytics:
        latest = db.query(AssessmentSession).filter(
            AssessmentSession.student_id == s.id,
            AssessmentSession.predicted_level.isnot(None),
            AssessmentSession.predicted_level != ""
        ).order_by(
            desc(AssessmentSession.updated_at),
            desc(AssessmentSession.created_at)
        ).first()

        if latest and latest.predicted_level:
            norm = latest.predicted_level.capitalize()
            st_category_counts[norm] = st_category_counts.get(norm, 0) + 1
        else:
            st_category_counts["Not Assessed"] += 1

    assessed_total = (
        st_category_counts["Beginner"] + 
        st_category_counts["Intermediate"] + 
        st_category_counts["Advanced"]
    ) or 1

    category_summary = [
        {
            "category": cat,
            "count": st_category_counts[cat],
            "percentage": round((st_category_counts[cat] / assessed_total * 100), 1)
        }
        for cat in ["Intermediate", "Beginner", "Advanced"]
    ]

    # Practice stats
    total_attempts = db.query(PracticeAttempt).count()
    correct_attempts = db.query(PracticeAttempt).filter(PracticeAttempt.is_correct == True).count()
    avg_accuracy = round((correct_attempts / total_attempts * 100), 1) if total_attempts > 0 else 0.0

    return {
        "range": time_range,
        "user_analytics": {
            "total_students": total_students,
            "new_registrations": new_in_range,
            "trend": trend_data
        },
        "learning_analytics": {
            "subject_popularity": subject_popularity,
            "category_distribution": category_summary,
            "total_study_sessions": db.query(StudySession).count(),
            "completed_onboarding_sessions": db.query(AssessmentSession).filter(AssessmentSession.status == "completed").count()
        },
        "practice_analytics": {
            "total_attempts": total_attempts,
            "correct_attempts": correct_attempts,
            "average_accuracy": avg_accuracy
        }
    }

# ── 4. Content / Curriculum Monitoring ───────────────────────────────────

@router.get("/content")
def get_curriculum_overview(db: Session = Depends(get_db)):
    """Curriculum monitoring overview: Exams, Subjects, Topics, Resources breakdown."""
    exams = db.query(Exam).all()
    curriculum = []

    for exam in exams:
        subjects_data = []
        for s in exam.subjects:
            topics_data = []
            for t in s.topics:
                resources_count = db.query(Resource).filter(Resource.topic_id == t.id).count()
                topics_data.append({
                    "id": str(t.id),
                    "name": t.name,
                    "difficulty": t.difficulty or "Medium",
                    "weightage": t.weightage or "10",
                    "estimated_hours": t.estimated_hours or 2.0,
                    "resources_count": resources_count
                })

            subjects_data.append({
                "id": str(s.id),
                "name": s.name,
                "topics_count": len(topics_data),
                "topics": topics_data
            })

        curriculum.append({
            "id": str(exam.id),
            "code": exam.code,
            "name": exam.name,
            "description": exam.description,
            "subjects_count": len(subjects_data),
            "subjects": subjects_data
        })

    return {
        "total_exams": len(exams),
        "total_subjects": db.query(Subject).count(),
        "total_topics": db.query(Topic).count(),
        "curriculum": curriculum
    }

# ── 5. Resources Management ──────────────────────────────────────────────

@router.get("/resources")
def get_resources_admin(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    subject: Optional[str] = None,
    resource_type: Optional[str] = None,
    level: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieve paginated resources with filtering for admin inspection."""
    query = db.query(Resource)

    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Resource.resource_name.ilike(search_term),
                Resource.platform.ilike(search_term),
                Resource.resource_type.ilike(search_term),
                Resource.level.ilike(search_term)
            )
        )

    if resource_type and resource_type.lower() != "all":
        if resource_type.lower() in ("pyq", "question_paper", "pyqs"):
            query = query.filter(
                or_(
                    Resource.resource_type.ilike("PYQ"),
                    Resource.resource_type.ilike("QUESTION_PAPER")
                )
            )
        else:
            query = query.filter(Resource.resource_type.ilike(resource_type))

    if level and level.lower() != "all":
        query = query.filter(Resource.level.ilike(level))

    if subject and subject.lower() != "all":
        query = query.join(Topic, Resource.topic_id == Topic.id)\
                     .join(Subject, Topic.subject_id == Subject.id)\
                     .filter(Subject.name.ilike(f"%{subject}%"))

    total_count = query.count()
    paginated_raw = query.order_by(Resource.created_at.desc()).offset((page - 1) * limit).limit(limit).all()

    resources = []
    for r in paginated_raw:
        topic_name = r.topic.name if r.topic else "General"
        subject_name = r.topic.subject.name if (r.topic and r.topic.subject) else "General"

        resources.append({
            "id": str(r.id),
            "resource_name": r.resource_name,
            "platform": r.platform or "Web Resource",
            "subject": subject_name,
            "topic": topic_name,
            "level": r.level or "All Levels",
            "resource_type": r.resource_type or "Article",
            "url": r.url,
            "recommendation_priority": r.recommendation_priority or 5,
            "is_active": r.is_active,
            "created_at": r.created_at.isoformat() if r.created_at else None
        })

    return {
        "total": total_count,
        "page": page,
        "limit": limit,
        "total_pages": (total_count + limit - 1) // limit if limit > 0 else 1,
        "resources": resources
    }

@router.patch("/resources/{resource_id}/toggle-status")
def toggle_resource_status(resource_id: uuid.UUID, db: Session = Depends(get_db)):
    """Safely toggle the active/inactive status of a learning resource."""
    resource = db.query(Resource).filter(Resource.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")

    resource.is_active = not resource.is_active
    db.commit()
    db.refresh(resource)

    # Record Admin Audit Log
    try:
        current_admin = db.query(Student).filter(Student.role == "admin").first()
        if current_admin:
            audit = AdminAuditLog(
                admin_id=current_admin.id,
                admin_email=current_admin.email or "admin@example.com",
                action="toggle_resource_status",
                target_type="resource",
                target_id=str(resource.id),
                details={"resource_name": resource.resource_name, "is_active": resource.is_active}
            )
            db.add(audit)
            db.commit()
    except Exception:
        db.rollback()

    return {
        "message": f"Resource status updated to {'active' if resource.is_active else 'inactive'}",
        "resource_id": str(resource.id),
        "is_active": resource.is_active
    }

# ── 6. Activity & Audit Logs ─────────────────────────────────────────────

@router.get("/activity")
def get_activity_logs(
    page: int = Query(1, ge=1),
    limit: int = Query(25, ge=1, le=100),
    activity_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieve platform event timeline and admin audit trail."""
    audit_logs_raw = db.query(AdminAuditLog).order_by(desc(AdminAuditLog.created_at)).limit(limit).all()

    items = []
    for log in audit_logs_raw:
        items.append({
            "id": f"audit_{log.id}",
            "actor": log.admin_email,
            "role": "admin",
            "action": log.action.replace("_", " ").title(),
            "target_type": log.target_type,
            "target_id": log.target_id,
            "details": log.details,
            "timestamp": log.created_at.isoformat() if log.created_at else None
        })

    # Also include recent student diagnostic events
    recent_assessments = db.query(AssessmentSession, Student).join(
        Student, AssessmentSession.student_id == Student.id
    ).filter(AssessmentSession.status == "completed").order_by(desc(AssessmentSession.updated_at)).limit(limit).all()

    for a, s in recent_assessments:
        items.append({
            "id": f"student_diag_{a.id}",
            "actor": s.full_name or s.email or "Student",
            "role": "student",
            "action": f"Completed Diagnostic ({a.predicted_level or 'Assessed'})",
            "target_type": "diagnostic",
            "target_id": str(a.id),
            "details": {"topic_id": str(a.topic_id)},
            "timestamp": a.updated_at.isoformat() if a.updated_at else a.created_at.isoformat()
        })

    items.sort(key=lambda x: x["timestamp"] or "", reverse=True)
    paginated_items = items[:limit]

    return {
        "total": len(items),
        "activities": paginated_items
    }

# ── 7. Platform Health ───────────────────────────────────────────────────

@router.get("/health")
def get_admin_health(db: Session = Depends(get_db)):
    """Comprehensive platform health, database connectivity, and telemetry indicators."""
    start_time = datetime.now(timezone.utc)
    db_connected = True
    db_error = None

    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        db_connected = False
        db_error = str(e)

    latency_ms = round((datetime.now(timezone.utc) - start_time).total_seconds() * 1000, 2)

    return {
        "status": "healthy" if db_connected else "degraded",
        "api": {
            "status": "online",
            "version": "1.0.0",
            "latency_ms": latency_ms
        },
        "database": {
            "status": "connected" if db_connected else "disconnected",
            "engine": "PostgreSQL",
            "error": db_error
        },
        "telemetry": {
            "total_students": db.query(Student).filter(Student.role == "student").count(),
            "total_topics": db.query(Topic).count(),
            "total_resources": db.query(Resource).count(),
            "active_resources": db.query(Resource).filter(Resource.is_active == True).count(),
            "total_assessments": db.query(AssessmentSession).count(),
            "total_study_sessions": db.query(StudySession).count()
        },
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
