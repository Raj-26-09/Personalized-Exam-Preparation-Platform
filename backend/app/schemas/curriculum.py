from pydantic import BaseModel, ConfigDict, computed_field
import uuid
from datetime import datetime
from typing import Optional

class CurriculumBase(BaseModel):
    id: uuid.UUID
    name: str
    description: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class ExamResponse(CurriculumBase):
    code: Optional[str] = None

    @computed_field
    @property
    def exam_id(self) -> uuid.UUID:
        return self.id

class SubjectResponse(CurriculumBase):
    exam_id: uuid.UUID

    @computed_field
    @property
    def subject_id(self) -> uuid.UUID:
        return self.id

class TopicResponse(CurriculumBase):
    subject_id: uuid.UUID
    learning_order: Optional[int] = 1
    difficulty: Optional[str] = None
    weightage: Optional[str] = None
    estimated_hours: Optional[float] = None
    prerequisite_id: Optional[uuid.UUID] = None
    ai_context: Optional[str] = None

    @computed_field
    @property
    def topic_id(self) -> uuid.UUID:
        return self.id

class ResourceResponse(BaseModel):
    id: uuid.UUID
    topic_id: Optional[uuid.UUID] = None
    exam_id: Optional[uuid.UUID] = None
    level: Optional[str] = None
    resource_name: str
    platform: Optional[str] = None
    resource_type: Optional[str] = None
    url: Optional[str] = None
    recommendation_priority: Optional[int] = None
    year: Optional[int] = None
    file_name: Optional[str] = None
    file_size: Optional[str] = None
    is_active: Optional[bool] = True
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

