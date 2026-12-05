from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional
import uuid
from pydantic import BaseModel

from app.api.deps import get_db, get_current_user, get_current_user_or_demo
from app.models.question import Question
from app.models.topic import Topic
from app.models.practice import PracticeAttempt
from app.models.student import Student
from app.services.llm_service import LLMService

router = APIRouter(prefix="/practice", tags=["Practice"])
llm_service = LLMService()

class PracticeAttemptRequest(BaseModel):
    question_id: uuid.UUID
    selected_option: str
    time_taken_seconds: Optional[int] = 30

class GenerateQuestionRequest(BaseModel):
    topic_id: Optional[uuid.UUID] = None
    topic_name: Optional[str] = None
    difficulty: Optional[str] = "Medium"

class QuestionResponse(BaseModel):
    id: uuid.UUID
    topic_id: uuid.UUID
    question_text: str
    question_type: str
    difficulty: Optional[str] = "Medium"
    source: Optional[str] = "GATE Previous Years"
    year: Optional[int] = None
    options: Optional[list] = None
    explanation: Optional[str] = None

    class Config:
        from_attributes = True

@router.post("/generate", response_model=QuestionResponse)
def generate_ai_practice_question(
    req: GenerateQuestionRequest,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Dynamically generate a new GATE CSE practice question adhering strictly to requested parameters."""
    topic = None
    if req.topic_id:
        topic = db.query(Topic).filter(Topic.id == req.topic_id).first()
    
    # If not found by ID, attempt keyword matching on Topic table for DB FK
    if not topic and req.topic_name:
        topic = db.query(Topic).filter(Topic.name.ilike(f"%{req.topic_name}%")).first()
        if not topic:
            # Try matching individual keywords (e.g. "Scheduling", "Deadlock", "Memory", "Paging", "Normalization", etc.)
            clean_words = req.topic_name.replace("&", " ").replace("/", " ").replace("-", " ").split()
            for word in clean_words:
                if len(word) >= 4:
                    topic = db.query(Topic).filter(Topic.name.ilike(f"%{word}%")).first()
                    if topic:
                        break

    # Determine topic_name and subject_name
    # CRITICAL: Always use req.topic_name as the primary generation topic if provided!
    target_topic_name = req.topic_name if req.topic_name else (topic.name if topic else "Process Scheduling")
    subject_name = topic.subject.name if (topic and topic.subject) else "Computer Science"

    # Fallback topic for Foreign Key constraint if no matching topic exists in DB
    fallback_topic = topic or db.query(Topic).first()
    topic_fk_id = fallback_topic.id if fallback_topic else uuid.uuid4()
    
    ai_q = llm_service.generate_practice_question(
        topic_name=target_topic_name,
        difficulty=req.difficulty or "Medium",
        subject_name=subject_name
    )

    # Persist the newly generated question in the database
    new_q = Question(
        id=uuid.uuid4(),
        topic_id=topic_fk_id,
        question_text=ai_q.question_text,
        question_type="MCQ",
        difficulty=ai_q.difficulty,
        source=ai_q.source,
        year=2026,
        options=ai_q.options,
        answer=ai_q.answer,
        explanation=ai_q.explanation
    )
    db.add(new_q)
    db.commit()
    db.refresh(new_q)
    return new_q

@router.get("/questions", response_model=List[QuestionResponse])
def get_practice_questions(
    subject_id: Optional[uuid.UUID] = None,
    topic_id: Optional[uuid.UUID] = None,
    topic_name: Optional[str] = None,
    difficulty: Optional[str] = None,
    limit: int = Query(default=10, le=50),
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Retrieve practice questions filtered strictly by topic or subject. Generates on-demand if topic has no questions."""
    target_topic = None

    if topic_id:
        target_topic = db.query(Topic).filter(Topic.id == topic_id).first()

    if not target_topic and topic_name:
        target_topic = db.query(Topic).filter(Topic.name.ilike(f"%{topic_name}%")).first()
        if not target_topic:
            clean_words = topic_name.replace("&", " ").replace("/", " ").replace("-", " ").split()
            for word in clean_words:
                if len(word) >= 4:
                    target_topic = db.query(Topic).filter(Topic.name.ilike(f"%{word}%")).first()
                    if target_topic:
                        break

    # If specific topic requested:
    if target_topic or topic_name:
        effective_name = target_topic.name if target_topic else topic_name
        effective_topic_id = target_topic.id if target_topic else None
        
        query = db.query(Question)
        if effective_topic_id:
            query = query.filter(
                or_(
                    Question.topic_id == effective_topic_id,
                    Question.question_text.ilike(f"%{effective_name}%")
                )
            )
        else:
            query = query.filter(Question.question_text.ilike(f"%{effective_name}%"))

        if difficulty and difficulty.lower() != "all":
            diff_q = query.filter(Question.difficulty.ilike(difficulty))
            if diff_q.count() > 0:
                query = diff_q

        questions = query.limit(limit).all()

        # If no questions exist yet for this specific topic, synthesize authentic questions on-the-fly
        if not questions:
            subject_name = target_topic.subject.name if (target_topic and target_topic.subject) else "Computer Science"
            fallback_topic = target_topic or db.query(Topic).first()
            topic_fk_id = fallback_topic.id if fallback_topic else uuid.uuid4()

            diff_to_gen = difficulty if (difficulty and difficulty.lower() != "all") else "Medium"
            generated_list = []

            # Generate 2 practice questions for this topic
            for _ in range(2):
                try:
                    ai_q = llm_service.generate_practice_question(
                        topic_name=effective_name,
                        difficulty=diff_to_gen,
                        subject_name=subject_name
                    )
                    new_q = Question(
                        id=uuid.uuid4(),
                        topic_id=topic_fk_id,
                        question_text=ai_q.question_text,
                        question_type="MCQ",
                        difficulty=ai_q.difficulty,
                        source=ai_q.source or "GATE Adaptive Practice",
                        year=2026,
                        options=ai_q.options,
                        answer=ai_q.answer,
                        explanation=ai_q.explanation
                    )
                    db.add(new_q)
                    generated_list.append(new_q)
                except Exception as e:
                    print(f"[Error generating question for {effective_name}]: {e}")
                    break

            if generated_list:
                db.commit()
                for q in generated_list:
                    db.refresh(q)
                return generated_list

        return questions

    # General practice questions (when no topic specified)
    query = db.query(Question)
    if subject_id:
        query = query.join(Topic, Question.topic_id == Topic.id).filter(Topic.subject_id == subject_id)

    if difficulty and difficulty.lower() != "all":
        query = query.filter(Question.difficulty.ilike(difficulty))

    return query.limit(limit).all()

@router.post("/attempt")
def submit_practice_attempt(
    req: PracticeAttemptRequest,
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Submit a question solution attempt and get instant accuracy evaluation."""
    question = db.query(Question).filter(Question.id == req.question_id).first()
    if not question:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Question not found")

    import re
    def clean_opt(text: str) -> str:
        return re.sub(r"^(?:\([a-d]\)|[a-d]\)|[a-d]:|[a-d]\.)\s*", "", text.strip(), flags=re.IGNORECASE).strip()

    is_correct = (
        req.selected_option.strip().lower() == question.answer.strip().lower() or
        clean_opt(req.selected_option).lower() == clean_opt(question.answer).lower()
    )
    
    student_id = current_user.id

    attempt = PracticeAttempt(
        student_id=student_id,
        question_id=question.id,
        topic_id=question.topic_id,
        selected_option=req.selected_option,
        is_correct=is_correct,
        time_taken_seconds=req.time_taken_seconds
    )
    db.add(attempt)
    db.commit()

    return {
        "is_correct": is_correct,
        "correct_answer": question.answer,
        "explanation": question.explanation or "Consistent application of core concepts yields the correct answer.",
        "attempt_id": str(attempt.id)
    }

@router.get("/history")
def get_practice_history(
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Fetch recent practice attempt history for the authenticated student."""
    student_id = current_user.id
    attempts = db.query(PracticeAttempt).filter(PracticeAttempt.student_id == student_id).order_by(PracticeAttempt.created_at.desc()).limit(20).all()
    
    return [
        {
            "id": str(att.id),
            "question_id": str(att.question_id),
            "selected_option": att.selected_option,
            "is_correct": att.is_correct,
            "created_at": att.created_at.isoformat() if att.created_at else None
        }
        for att in attempts
    ]

@router.get("/statistics")
def get_practice_statistics(
    current_user: Student = Depends(get_current_user_or_demo),
    db: Session = Depends(get_db)
):
    """Get real practice performance statistics for authenticated student."""
    student_id = current_user.id
    attempts = db.query(PracticeAttempt).filter(PracticeAttempt.student_id == student_id).all()
    total = len(attempts)
    correct = sum(1 for a in attempts if a.is_correct)
    accuracy = round((correct / total * 100), 1) if total > 0 else 0.0

    activity_dates = set(a.created_at.date() for a in attempts if a.created_at)
    streak_days = len(activity_dates)

    return {
        "total_attempted": total,
        "correct_attempts": correct,
        "accuracy_percentage": accuracy,
        "streak_days": streak_days
    }
