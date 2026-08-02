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

class RecommendationResponse(BaseModel):
    student_category: str
    overall_score: float
    estimated_completion_days: float
    study_plan: List[StudyPlanItem]
    revision_topics: List[str]
    strong_topics: List[str]
    weak_topics: List[str]
