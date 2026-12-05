from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from app.db.base import Base
from app.db.session import engine
from app.core.config import settings

from app.api.routers import auth
from app.api.routers import student
from app.api.routers import curriculum
from app.api.routers import assessment
from app.api.routers import recommendation
from app.api.routers import roadmap
from app.api.routers import practice
from app.api.routers import planner
from app.api.routers import progress
from app.api.routers import analytics
from app.api.routers import dashboard
from app.api.routers import health
from app.api.routers import admin

app = FastAPI(
    title=settings.project_name,
    version="1.0.0",
    description="Full-stack FastAPI backend supporting the GATE Computer Science & Engineering Exam Preparation Platform."
)

origins = [origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()]
if "*" not in origins and "http://localhost:5173" not in origins:
    origins.extend(["http://localhost:5173", "http://127.0.0.1:5173"])

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Automatically create database tables on app startup
try:
    Base.metadata.create_all(bind=engine)
except Exception as e:
    print(f"[Warning] Engine table creation deferred: {e}")

# Register all API routers under /api
app.include_router(auth.router, prefix="/api")
app.include_router(student.router, prefix="/api")
app.include_router(curriculum.router, prefix="/api")
app.include_router(assessment.router, prefix="/api")
app.include_router(recommendation.router, prefix="/api")
app.include_router(roadmap.router, prefix="/api")
app.include_router(practice.router, prefix="/api")
app.include_router(planner.router, prefix="/api")
app.include_router(progress.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(health.router, prefix="/api")
app.include_router(admin.router, prefix="/api")

# Static files for hosted media (PDF question papers, etc.)
from fastapi.staticfiles import StaticFiles
media_dir = os.path.abspath(os.path.join(os.path.dirname(os.path.dirname(__file__)), "media"))
os.makedirs(media_dir, exist_ok=True)
app.mount("/media", StaticFiles(directory=media_dir), name="media")

@app.get("/")
def root():
    return {
        "status": "running",
        "project": settings.project_name,
        "docs": "/docs"
    }
