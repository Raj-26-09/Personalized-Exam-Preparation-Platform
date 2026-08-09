from pydantic import BaseModel
from typing import List, Optional
import uuid

class ResourceURLs(BaseModel):
    youtube: Optional[str] = None
    course: Optional[str] = None
    article: Optional[str] = None

class StudyPlanItem(BaseModel):
    topic_id: str
    topic_name: str
    priority: float
    estimated_hours: float
    resources: ResourceURLs

class RecommendedTopic(BaseModel):
    topic_id: uuid.UUID
    topic_name: str
    subject_name: str
    priority_score: float
    reason: str
    estimated_hours: float
    prerequisite_name: Optional[str] = None

class RecommendationResponse(BaseModel):
    student_category: str
    overall_score: float
    estimated_completion_days: float
    study_plan: List[StudyPlanItem]
    revision_topics: List[str]
    strong_topics: List[str]
    weak_topics: List[str]

