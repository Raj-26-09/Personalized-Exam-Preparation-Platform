from sqlalchemy.orm import Session
from fastapi import HTTPException
import uuid
from typing import List
from datetime import datetime

from app.models.student import Student
from app.models.assessment import AdaptiveAssessment
from app.services.assessment.question_selector import select_questions_for_student
from app.services.assessment.scoring import score_assessment
from app.schemas.assessment import QuestionDTO, StudentAnswer

class AssessmentEngine:
    def start_assessment(self, db: Session, student_id: uuid.UUID):
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")

        # Select questions
        questions = select_questions_for_student(db, student_id)
        question_ids = [str(q.id) for q in questions]

        # Create session
        assessment = AdaptiveAssessment(
            student_id=student_id,
            selected_question_ids=question_ids,
            status="pending"
        )
        db.add(assessment)
        db.commit()
        db.refresh(assessment)

        # Map to DTOs
        q_dtos = []
        for q in questions:
            q_dtos.append(QuestionDTO(
                id=q.id,
                question_text=q.question_text,
                question_type=q.question_type,
                difficulty=q.difficulty,
                topic_id=q.topic_id  # Direct FK on Question (subtopic layer removed)
            ))


        return {
            "assessment_id": assessment.id,
            "questions": q_dtos
        }

    def submit_assessment(self, db: Session, assessment_id: uuid.UUID, answers: List[StudentAnswer]):
        assessment = db.query(AdaptiveAssessment).filter(AdaptiveAssessment.id == assessment_id).first()
        if not assessment:
            raise HTTPException(status_code=404, detail="Assessment not found")
            
        if assessment.status == "completed":
            raise HTTPException(status_code=400, detail="Assessment already submitted")

        # Convert List[StudentAnswer] to dict for scoring
        ans_dict = {ans.question_id: ans.selected_answer for ans in answers}
        
        # Ensure answers only apply to requested questions
        valid_answers = {k: v for k, v in ans_dict.items() if str(k) in assessment.selected_question_ids}

        # Score
        result = score_assessment(db, valid_answers)

        # Update DB
        assessment.status = "completed"
        assessment.completed_at = datetime.utcnow()
        assessment.score = result["total_score"]
        assessment.percentage = result["percentage"]
        assessment.category = result["category"]
        assessment.topic_analysis = {
            "topic_wise_scores": result["topic_wise_scores"],
            "strengths": [str(x) for x in result["strengths"]],
            "weak_topics": [str(x) for x in result["weak_topics"]]
        }
        
        db.commit()
        db.refresh(assessment)

        return {
            "assessment_id": assessment.id,
            "total_score": assessment.score,
            "percentage": assessment.percentage,
            "category": assessment.category,
            "topic_wise_scores": result["topic_wise_scores"],
            "strengths": result["strengths"],
            "weak_topics": result["weak_topics"]
        }
