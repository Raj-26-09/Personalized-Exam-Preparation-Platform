from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db.base import Base
from app.db.session import engine
from app.api.routers import curriculum
from app.api.routers import student
from app.api.routers import assessment
from app.api.routers import recommendation
from app.api.routers import planner

app = FastAPI(
    title="AI Exam Preparation Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Automatically create database tables on app startup
Base.metadata.create_all(bind=engine)

app.include_router(curriculum.router, prefix="/api")
app.include_router(student.router, prefix="/api")
app.include_router(assessment.router, prefix="/api")
app.include_router(recommendation.router, prefix="/api")
app.include_router(planner.router, prefix="/api")

@app.get("/")
def root():
    return {
        "status": "running",
        "project": "AI Exam Preparation Platform"
    }

