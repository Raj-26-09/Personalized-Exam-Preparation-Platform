from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import uuid

from app.api.deps import get_db
from app.schemas.recommendation import RecommendationResponse
from app.services.recommendation.recommendation_engine import RecommendationEngine

router = APIRouter(tags=["Recommendations"])
recommendation_engine = RecommendationEngine()

@router.get("/students/{student_id}/recommendations", response_model=RecommendationResponse)
def get_student_recommendations(student_id: uuid.UUID, db: Session = Depends(get_db)):
    """Generate a personalized recommendation study plan for the student."""
    return recommendation_engine.get_recommendations(db, student_id)
