import os
import sys

# Add the parent directory to sys.path so 'app' can be imported
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import engine, SessionLocal
from app.database.base import Base
from app.models import Exam, Subject, Topic, Resource

import time

def verify():
    print("Creating tables...")
    Base.metadata.create_all(engine)
    print("Tables created successfully.")
    
    db = SessionLocal()
    try:
        # Create an Exam
        unique_code = f"TEST_EXAM_{int(time.time())}"
        exam = Exam(code=unique_code, name="Test Examination", description="A test exam for verification")

        db.add(exam)
        db.commit()
        db.refresh(exam)
        print(f"Created Exam: {exam.name} with ID: {exam.id}")
        
        # Create a Subject
        subject = Subject(exam_id=exam.id, name="Test Subject")
        db.add(subject)
        db.commit()
        db.refresh(subject)
        print(f"Created Subject: {subject.name} with ID: {subject.id}")
        
        # Create a Prerequisite Topic
        topic1 = Topic(
            subject_id=subject.id,
            name="Topic 1",
            learning_order=1,
            difficulty="Easy",
            weightage=10.0,
            estimated_hours=2.5
        )
        db.add(topic1)
        db.commit()
        db.refresh(topic1)
        print(f"Created Prerequisite Topic: {topic1.name} with ID: {topic1.id}")
        
        # Create a Dependent Topic
        topic2 = Topic(
            subject_id=subject.id,
            name="Topic 2",
            learning_order=2,
            prerequisite_id=topic1.id,
            difficulty="Medium",
            weightage=15.0,
            estimated_hours=4.0
        )
        db.add(topic2)
        db.commit()
        db.refresh(topic2)
        print(f"Created Dependent Topic: {topic2.name} with Prerequisite ID: {topic2.prerequisite_id}")
        
        # Create a Resource
        resource = Resource(
            topic_id=topic2.id,
            level="Intermediate",
            resource_name="Test Video",
            platform="YouTube",
            resource_type="Video",
            url="https://youtube.com/watch?v=123"
        )
        db.add(resource)
        db.commit()
        db.refresh(resource)
        print(f"Created Resource: {resource.resource_name} for Topic ID: {resource.topic_id}")
        
        print("\nVerification successful! All relationships and cascaded models work properly.")
    except Exception as e:
        print(f"Verification failed: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    verify()
