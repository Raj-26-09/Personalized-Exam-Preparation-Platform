from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional, List
import uuid
from datetime import datetime

class StudentBase(BaseModel):
    full_name: str
    email: Optional[EmailStr] = None
    profile_picture: Optional[str] = None
    google_id: Optional[str] = None
    college_name: Optional[str] = None
    degree: Optional[str] = None
    graduation_year: Optional[int] = None
    selected_exam: Optional[str] = None
    role: str = "student"

class StudentCreate(StudentBase):
    pass

class StudentResponse(StudentBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class StudentAssessmentBase(BaseModel):
    experience_level: Optional[str] = None
    confidence_score: Optional[int] = None
    preferred_learning_style: Optional[str] = None
    daily_study_hours: Optional[int] = None

class StudentAssessmentCreate(StudentAssessmentBase):
    pass

class StudentAssessmentResponse(StudentAssessmentBase):
    id: uuid.UUID
    student_id: uuid.UUID
    assessment_date: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class StudentTopicSelectionBase(BaseModel):
    selected_subject: str
    selected_topics: List[str]

class StudentTopicSelectionCreate(StudentTopicSelectionBase):
    pass

class StudentTopicSelectionResponse(StudentTopicSelectionBase):
    id: uuid.UUID
    student_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class StudentProfileResponse(StudentResponse):
    assessments: List[StudentAssessmentResponse]
    topic_selections: List[StudentTopicSelectionResponse]
