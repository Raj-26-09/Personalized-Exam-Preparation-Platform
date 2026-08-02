from pydantic import BaseModel, ConfigDict
from typing import List, Dict, Any
import uuid

class QuestionDTO(BaseModel):
    id: uuid.UUID
    question_text: str
    question_type: str
    difficulty: str | None
    topic_id: uuid.UUID | None
    model_config = ConfigDict(from_attributes=True)

class AssessmentStartResponse(BaseModel):
    assessment_id: uuid.UUID
    questions: List[QuestionDTO]

class StudentAnswer(BaseModel):
    question_id: uuid.UUID
    selected_answer: str

class AssessmentSubmitRequest(BaseModel):
    assessment_id: uuid.UUID
    answers: List[StudentAnswer]

class TopicScore(BaseModel):
    total: int
    correct: int
    percentage: float

class AssessmentResultResponse(BaseModel):
    assessment_id: uuid.UUID
    total_score: float
    percentage: float
    category: str
    topic_wise_scores: Dict[str, TopicScore]
    strengths: List[str]
    weak_topics: List[str]
    model_config = ConfigDict(from_attributes=True)

