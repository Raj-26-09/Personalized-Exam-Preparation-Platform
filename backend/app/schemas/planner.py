from pydantic import BaseModel, ConfigDict, computed_field
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime


class StudyPlanItem(BaseModel):
    topic_id: uuid.UUID
    planned_date: datetime
    estimated_hours: float
    status: str

class StudyPlanResponse(BaseModel):
    sessions: List[StudyPlanItem]

class ProgressUpdateRequest(BaseModel):
    topic_id: uuid.UUID
    study_time_hours: float
    completion_percentage: float
    status: Optional[str] = "Completed"

class ProgressUpdateResponse(BaseModel):
    id: uuid.UUID
    total_time_spent: float
    completion_percentage: float
    last_studied: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

    @computed_field
    @property
    def progress_id(self) -> uuid.UUID:
        return self.id


class OverallProgressResponse(BaseModel):
    overall_completion_percentage: float
    completed_topics: List[uuid.UUID]
    pending_topics: List[uuid.UUID]
    estimated_remaining_days: float
    total_study_hours: float

class AnalyticsResponse(BaseModel):
    study_streak: int
    average_study_hours: float
    strongest_topics: List[uuid.UUID]
    weakest_topics: List[uuid.UUID]
    recommendation_completion: float
    assessment_history: List[Dict[str, Any]]
