from sqlalchemy.orm import Session
from fastapi import HTTPException
import uuid

from app.models.student import Student, StudentTopicSelection
from app.models.assessment import AssessmentSession
from app.services.recommendation.roadmap_generator import generate_roadmap
from app.services.recommendation.rules import DEFAULT_DAILY_STUDY_HOURS

class RecommendationEngine:
    def get_recommendations(self, db: Session, student_id: uuid.UUID):
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")
            
        # Find all completed dynamic assessment sessions for this student
        sessions = db.query(AssessmentSession)\
            .filter(AssessmentSession.student_id == student_id)\
            .filter(AssessmentSession.status == "completed")\
            .all()
            
        weak_topics = []
        strong_topics = []
        
        # Aggregate evaluations across topics
        for session in sessions:
            topic_str = str(session.topic_id)
            if session.predicted_level == "Beginner":
                if topic_str not in weak_topics:
                    weak_topics.append(topic_str)
            elif session.predicted_level == "Advanced":
                if topic_str not in strong_topics:
                    strong_topics.append(topic_str)

        # Basic scoring proxy based on strong topics vs all evaluated topics
        overall_score = 0.0
        if sessions:
            overall_score = (len(strong_topics) / len(sessions)) * 100.0

        # Overall student category logic based on evaluated topics
        student_category = "Beginner"
        if sessions:
            if len(strong_topics) > len(weak_topics):
                student_category = "Advanced"
            elif len(weak_topics) > 0:
                student_category = "Intermediate"
            elif len(strong_topics) == 0 and len(weak_topics) == 0:
                # If they evaluated mostly Intermediate
                student_category = "Intermediate"
        
        selection = db.query(StudentTopicSelection).filter(StudentTopicSelection.student_id == student_id).first()
        selected_topics = []
        if selection and selection.selected_topics:
            selected_topics = [str(tid) for tid in selection.selected_topics]

        roadmap = generate_roadmap(selected_topics, weak_topics, strong_topics, db=db)

        study_plan = []
        total_hours = 0.0
        
        for item in roadmap:
            total_hours += item["estimated_hours"]
            study_plan.append({
                "topic_id": item["topic_id"],
                "topic_name": item["topic_name"],
                "priority": item["priority"],
                "estimated_hours": item["estimated_hours"],
                "resources": item["resources"]
            })
            
        daily_hours = DEFAULT_DAILY_STUDY_HOURS
        if student.assessments and len(student.assessments) > 0:
            init_assessment = student.assessments[0]
            if init_assessment.daily_study_hours:
                daily_hours = float(init_assessment.daily_study_hours)
                
        estimated_days = total_hours / daily_hours if daily_hours > 0 else 0
        
        revision_topics = [t for t in selected_topics if t not in weak_topics]

        return {
            "student_category": student_category,
            "overall_score": overall_score,
            "estimated_completion_days": round(estimated_days, 1),
            "study_plan": study_plan,
            "revision_topics": revision_topics,
            "strong_topics": strong_topics,
            "weak_topics": weak_topics
        }
