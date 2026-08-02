from sqlalchemy.orm import Session
from fastapi import HTTPException, status
import uuid

from app.models.student import Student, StudentAssessment, StudentTopicSelection
from app.schemas.student import StudentCreate, StudentAssessmentCreate, StudentTopicSelectionCreate

class StudentService:
    def create_student(self, db: Session, student_in: StudentCreate):
        if student_in.email:
            existing = db.query(Student).filter(Student.email == student_in.email).first()
            if existing:
                raise HTTPException(status_code=400, detail="Email already registered")
        student = Student(**student_in.model_dump())
        db.add(student)
        db.commit()
        db.refresh(student)
        return student

    def get_student(self, db: Session, student_id: uuid.UUID):
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")
        return student

    def add_assessment(self, db: Session, student_id: uuid.UUID, assessment_in: StudentAssessmentCreate):
        student = self.get_student(db, student_id)
        assessment = StudentAssessment(student_id=student.id, **assessment_in.model_dump())
        db.add(assessment)
        db.commit()
        db.refresh(assessment)
        return assessment

    def add_topic_selection(self, db: Session, student_id: uuid.UUID, selection_in: StudentTopicSelectionCreate):
        student = self.get_student(db, student_id)
        selection = StudentTopicSelection(student_id=student.id, **selection_in.model_dump())
        db.add(selection)
        db.commit()
        db.refresh(selection)
        return selection

    def get_profile(self, db: Session, student_id: uuid.UUID):
        student = self.get_student(db, student_id)
        return student
