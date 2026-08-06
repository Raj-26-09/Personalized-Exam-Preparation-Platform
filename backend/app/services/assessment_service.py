from sqlalchemy.orm import Session
from fastapi import HTTPException
import uuid
from datetime import datetime

from app.models.student import Student
from app.models.topic import Topic
from app.models.resource import Resource
from app.models.assessment import AssessmentSession, AssessmentMessage
from app.schemas.assessment import AssessmentMessageDTO
from app.services.llm_service import LLMService

class AssessmentService:
    def __init__(self):
        self.llm_service = LLMService()

    def start_assessment(self, db: Session, student_id: uuid.UUID, topic_id: uuid.UUID):
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")

        topic = db.query(Topic).filter(Topic.id == topic_id).first()
        if not topic:
            raise HTTPException(status_code=404, detail="Topic not found")

        # Create session
        session = AssessmentSession(
            student_id=student_id,
            topic_id=topic_id,
            status="in_progress"
        )
        db.add(session)
        db.commit()
        db.refresh(session)

        # Call LLM for first turn
        turn_result = self.llm_service.generate_turn(
            topic_name=topic.name,
            ai_context=topic.ai_context or "Standard computer science topic.",
            chat_history=[]
        )

        # Save AI's opening message
        message = AssessmentMessage(
            session_id=session.id,
            sender="ai",
            content=turn_result.next_question or "Let's begin. What do you know about this topic?",
            turn_number=1
        )
        db.add(message)
        db.commit()
        db.refresh(message)
        
        msg_dto = AssessmentMessageDTO.model_validate(message)

        return {
            "session_id": session.id,
            "topic_id": topic.id,
            "initial_message": msg_dto
        }

    def submit_answer(self, db: Session, session_id: uuid.UUID, student_answer: str):
        session = db.query(AssessmentSession).filter(AssessmentSession.id == session_id).first()
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        if session.status == "completed":
            raise HTTPException(status_code=400, detail="Session is already completed")
            
        topic = db.query(Topic).filter(Topic.id == session.topic_id).first()

        # Get history to determine turn number
        history = db.query(AssessmentMessage).filter(AssessmentMessage.session_id == session_id).order_by(AssessmentMessage.turn_number).all()
        current_turn = len(history) + 1

        # Save student message
        student_msg = AssessmentMessage(
            session_id=session.id,
            sender="student",
            content=student_answer,
            turn_number=current_turn
        )
        db.add(student_msg)
        db.commit()
        
        # Build chat history for LLM
        chat_history = [{"sender": msg.sender, "content": msg.content} for msg in history]
        chat_history.append({"sender": "student", "content": student_answer})

        # Call LLM
        turn_result = self.llm_service.generate_turn(
            topic_name=topic.name,
            ai_context=topic.ai_context or "Standard computer science topic.",
            chat_history=chat_history
        )
        
        # Handle completion
        if turn_result.is_complete:
            session.status = "completed"
            session.completed_at = datetime.utcnow()
            session.predicted_level = turn_result.evaluated_level or "Intermediate"
            
            ai_content = turn_result.feedback or f"Assessment complete. Evaluated level: {session.predicted_level}"
        else:
            ai_content = f"{turn_result.feedback}\n\n{turn_result.next_question}" if turn_result.feedback else turn_result.next_question
            
        # Save AI message
        ai_msg = AssessmentMessage(
            session_id=session.id,
            sender="ai",
            content=ai_content,
            turn_number=current_turn + 1
        )
        db.add(ai_msg)
        db.commit()
        db.refresh(ai_msg)
        
        ai_msg_dto = AssessmentMessageDTO.model_validate(ai_msg)

        return {
            "session_id": session.id,
            "ai_response": ai_msg_dto,
            "is_complete": turn_result.is_complete
        }

    def get_results(self, db: Session, session_id: uuid.UUID):
        session = db.query(AssessmentSession).filter(AssessmentSession.id == session_id).first()
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
            
        history = db.query(AssessmentMessage).filter(AssessmentMessage.session_id == session_id).order_by(AssessmentMessage.turn_number).all()
        transcript = [AssessmentMessageDTO.model_validate(msg) for msg in history]
        
        resources = []
        if session.status == "completed" and session.predicted_level:
            # Map resources
            db_resources = db.query(Resource)\
                .filter(Resource.topic_id == session.topic_id)\
                .filter(Resource.level == session.predicted_level)\
                .order_by(Resource.recommendation_priority.desc())\
                .all()
                
            if not db_resources:
                db_resources = db.query(Resource)\
                    .filter(Resource.topic_id == session.topic_id)\
                    .order_by(Resource.recommendation_priority.desc())\
                    .all()

            for res in db_resources:
                resources.append({
                    "id": res.id,
                    "resource_name": res.resource_name,
                    "platform": res.platform,
                    "resource_type": res.resource_type,
                    "url": res.url,
                    "level": res.level,
                    "recommendation_priority": res.recommendation_priority
                })

        return {
            "session_id": session.id,
            "topic_id": session.topic_id,
            "status": session.status,
            "predicted_level": session.predicted_level,
            "completed_at": session.completed_at,
            "transcript": transcript,
            "recommended_resources": resources
        }
