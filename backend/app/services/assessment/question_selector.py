from sqlalchemy.orm import Session
from sqlalchemy.sql.expression import func
from typing import List
from app.models.student import StudentTopicSelection
from app.models.question import Question
from app.services.assessment.rules import DEFAULT_QUESTION_COUNT

def select_questions_for_student(db: Session, student_id, count=DEFAULT_QUESTION_COUNT) -> List[Question]:
    selection = db.query(StudentTopicSelection).filter(StudentTopicSelection.student_id == student_id).first()
    if not selection or not selection.selected_topics:
        return db.query(Question).order_by(func.random()).limit(count).all()
        
    # selected_topics is a JSON array of topic IDs (strings or UUIDs)
    topic_ids = [str(tid) for tid in selection.selected_topics]

    # Query questions directly by topic_id (subtopic layer removed)
    questions = db.query(Question)\
        .filter(Question.topic_id.in_(topic_ids))\
        .order_by(func.random())\
        .limit(count)\
        .all()
        
    if len(questions) < count:
        pad_count = count - len(questions)
        exclude_ids = [q.id for q in questions]
        extra_query = db.query(Question)
        if exclude_ids:
            extra_query = extra_query.filter(~Question.id.in_(exclude_ids))
        extra = extra_query.order_by(func.random()).limit(pad_count).all()
        questions.extend(extra)
        
    return questions

