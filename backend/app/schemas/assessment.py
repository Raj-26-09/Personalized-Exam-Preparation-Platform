from pydantic import BaseModel, ConfigDict, computed_field
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime

class AssessmentStartRequest(BaseModel):
    student_id: uuid.UUID
    topic_id: uuid.UUID

class AssessmentMessageDTO(BaseModel):
    id: uuid.UUID
    sender: str
    content: str
    turn_number: int
    created_at: datetime

    @computed_field
    @property
    def timestamp(self) -> datetime:
        return self.created_at
    
    model_config = ConfigDict(from_attributes=True)

class AssessmentStartResponse(BaseModel):
    session_id: uuid.UUID
    topic_id: uuid.UUID
    initial_message: AssessmentMessageDTO

class AssessmentTurnRequest(BaseModel):
    session_id: uuid.UUID
    student_answer: str

class AssessmentTurnResponse(BaseModel):
    session_id: uuid.UUID
    ai_response: AssessmentMessageDTO
    is_complete: bool

class AssessmentResultResponse(BaseModel):
    session_id: uuid.UUID
    topic_id: uuid.UUID
    status: str
    predicted_level: Optional[str] = None
    completed_at: Optional[datetime] = None
    transcript: List[AssessmentMessageDTO]
    recommended_resources: List[Dict[str, Any]]
    
    model_config = ConfigDict(from_attributes=True)

# ── Dynamic Multi-Topic Diagnostic Schemas ──────────────────────

class DiagnosticGenerateRequest(BaseModel):
    exam_id: Optional[str] = None
    topic_ids: List[str]

class DiagnosticOptionDTO(BaseModel):
    label: str
    value: str # "expert" | "strong" | "basic" | "limited" | "none"
    score: int # 1 to 5

class DiagnosticQuestionDTO(BaseModel):
    id: str
    topic_id: str
    topic_name: str
    subject_name: str
    question: str
    difficulty: str
    options: List[DiagnosticOptionDTO]

class DiagnosticGenerateResponse(BaseModel):
    session_id: uuid.UUID
    total_questions: int
    current_question_index: int
    initial_message: Dict[str, Any]
    question: DiagnosticQuestionDTO

class DiagnosticAnswerRequest(BaseModel):
    question_id: str
    knowledge_level: str # "expert" | "strong" | "basic" | "limited" | "none"
    knowledge_label: str

class DiagnosticResultDetail(BaseModel):
    category: str # "BEGINNER" | "INTERMEDIATE" | "ADVANCED"
    score: int
    description: str
    strengths: List[str]
    priority_focus: List[str]
    recommended_resources: List[Dict[str, Any]] = []

class DiagnosticAnswerResponse(BaseModel):
    assessment_complete: bool = False
    completed: bool = False
    predicted_category: Optional[str] = None
    confidence_score: Optional[float] = None
    questions_answered: int = 0
    progress_percentage: int
    ai_message: Dict[str, Any]
    next_question: Optional[DiagnosticQuestionDTO] = None
    result: Optional[DiagnosticResultDetail] = None

