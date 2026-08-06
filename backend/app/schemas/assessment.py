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
