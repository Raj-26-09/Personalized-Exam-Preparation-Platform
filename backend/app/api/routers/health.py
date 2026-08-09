from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from datetime import datetime

from app.api.deps import get_db

router = APIRouter(prefix="/health", tags=["Health"])

@router.get("")
@router.get("/")
def check_health(db: Session = Depends(get_db)):
    """Health check endpoint verifying database connectivity."""
    db_status = "healthy"
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    return {
        "status": "online",
        "timestamp": datetime.utcnow().isoformat(),
        "database": db_status,
        "service": "AI Exam Preparation Platform API"
    }
