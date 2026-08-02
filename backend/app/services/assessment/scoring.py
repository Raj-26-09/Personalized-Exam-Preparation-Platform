from sqlalchemy.orm import Session
from typing import Dict, Any
import uuid
from app.models.question import Question
from app.services.assessment.rules import determine_category, STRENGTH_THRESHOLD, WEAKNESS_THRESHOLD

def score_assessment(db: Session, answers: Dict[uuid.UUID, str]) -> Dict[str, Any]:
    total_questions = len(answers)
    if total_questions == 0:
        return {
            "total_score": 0.0, 
            "percentage": 0.0, 
            "category": "Beginner", 
            "topic_wise_scores": {},
            "strengths": [],
            "weak_topics": []
        }

    correct_count = 0
    topic_analysis = {}

    for qid, student_answer in answers.items():
        question = db.query(Question).filter(Question.id == qid).first()
        if not question:
            continue
            
        # topic_id is now directly on Question (subtopic layer removed)
        topic_id_str = str(question.topic_id) if question.topic_id else "unknown"

        if topic_id_str not in topic_analysis:
            topic_analysis[topic_id_str] = {"total": 0, "correct": 0}
            
        topic_analysis[topic_id_str]["total"] += 1
        
        # Simple string match for MVP
        is_correct = str(student_answer).strip().lower() == str(question.answer).strip().lower()
        if is_correct:
            correct_count += 1
            topic_analysis[topic_id_str]["correct"] += 1

    # Calculate percentages for topics
    strengths = []
    weak_topics = []
    
    # Restructure topic analysis to match schema
    formatted_topic_analysis = {}
    for tid, stats in topic_analysis.items():
        t_perc = (stats["correct"] / stats["total"]) * 100.0 if stats["total"] > 0 else 0.0
        formatted_topic_analysis[tid] = {
            "total": stats["total"],
            "correct": stats["correct"],
            "percentage": t_perc
        }
        
        if tid != "unknown":
            if t_perc >= STRENGTH_THRESHOLD:
                strengths.append(tid)
            elif t_perc < WEAKNESS_THRESHOLD:
                weak_topics.append(tid)

    percentage = (correct_count / total_questions) * 100.0 if total_questions > 0 else 0.0
    category = determine_category(percentage)

    return {
        "total_score": correct_count,
        "percentage": percentage,
        "category": category,
        "topic_wise_scores": formatted_topic_analysis,
        "strengths": strengths,
        "weak_topics": weak_topics
    }

