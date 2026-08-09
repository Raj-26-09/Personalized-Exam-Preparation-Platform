from sqlalchemy.orm import Session
from fastapi import HTTPException, status
import uuid

from app.models.exam import Exam
from app.models.subject import Subject
from app.models.topic import Topic
from app.models.resource import Resource

class CurriculumService:
    def get_exams(self, db: Session):
        return db.query(Exam).all()

    def get_exam(self, db: Session, exam_id: uuid.UUID):
        exam = db.query(Exam).filter(Exam.id == exam_id).first()
        if not exam:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exam not found")
        return exam

    def get_subjects_by_exam(self, db: Session, exam_id: uuid.UUID):
        self.get_exam(db, exam_id)  # validates existence
        return db.query(Subject).filter(Subject.exam_id == exam_id).all()

    def get_subject(self, db: Session, subject_id: uuid.UUID):
        subject = db.query(Subject).filter(Subject.id == subject_id).first()
        if not subject:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subject not found")
        return subject

    def get_topics_by_subject(self, db: Session, subject_id: uuid.UUID):
        self.get_subject(db, subject_id)  # validates existence
        return db.query(Topic).filter(Topic.subject_id == subject_id).all()

    def get_topic(self, db: Session, topic_id: uuid.UUID):
        topic = db.query(Topic).filter(Topic.id == topic_id).first()
        if not topic:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")
        return topic

    def get_resources_by_topic(self, db: Session, topic_id: uuid.UUID):
        self.get_topic(db, topic_id)  # validates existence
        return db.query(Resource).filter(Resource.topic_id == topic_id).all()

    def get_resource(self, db: Session, resource_id: uuid.UUID):
        resource = db.query(Resource).filter(Resource.id == resource_id).first()
        if not resource:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")
        return resource

    def get_all_resources(self, db: Session, limit: int = 100):
        return db.query(Resource).limit(limit).all()
