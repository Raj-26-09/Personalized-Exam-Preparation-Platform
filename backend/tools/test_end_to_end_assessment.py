import os
import sys
import uuid
from datetime import datetime

# Add parent directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.models.student import Student
from app.models.exam import Exam
from app.models.subject import Subject
from app.models.topic import Topic
from app.models.resource import Resource
from app.models.assessment import AssessmentSession
from app.services.assessment_service import AssessmentService
from app.services.planner.study_planner import generate_study_plan

def run_end_to_end_tests():
    print("=" * 60)
    print("STARTING END-TO-END OPERATIONAL ASSESSMENT & PLANNER TEST")
    print("=" * 60)
    
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # 1. Setup/Retrieve Test Student and GATE CSE Topic
        student = db.query(Student).filter(Student.email == "test_e2e_student@example.com").first()
        if not student:
            student = Student(
                full_name="E2E Test Student",
                email="test_e2e_student@example.com",
                selected_exam="GATE CSE"
            )
            db.add(student)
            db.commit()
            db.refresh(student)
        print(f"[SUCCESS] Test Student verified: ID={student.id}, Name={student.full_name}")

        # Fetch or create test exam/subject/topic
        exam = db.query(Exam).first()
        if not exam:
            exam = Exam(name="GATE CSE", code="GATE_CSE")
            db.add(exam)
            db.commit()
            db.refresh(exam)

        subject = db.query(Subject).filter(Subject.exam_id == exam.id).first()
        if not subject:
            subject = Subject(exam_id=exam.id, name="Data Structures & Algorithms")
            db.add(subject)
            db.commit()
            db.refresh(subject)

        topic = db.query(Topic).filter(Topic.subject_id == subject.id).first()
        if not topic:
            topic = Topic(
                subject_id=subject.id,
                name="Binary Search Trees",
                estimated_hours=3.0,
                difficulty="Intermediate",
                ai_context="Binary Search Tree properties, insertion, deletion, and time complexity."
            )
            db.add(topic)
            db.commit()
            db.refresh(topic)

        # Ensure dynamic resources exist for topic
        existing_res = db.query(Resource).filter(Resource.topic_id == topic.id).all()
        if not existing_res:
            r1 = Resource(
                topic_id=topic.id,
                resource_name="Advanced BST & AVL Trees Video",
                platform="YouTube",
                resource_type="Video",
                level="Advanced",
                url="https://youtube.com/watch?v=bst_advanced",
                recommendation_priority=10
            )
            r2 = Resource(
                topic_id=topic.id,
                resource_name="Intermediate BST Operations",
                platform="GeeksForGeeks",
                resource_type="Article",
                level="Intermediate",
                url="https://geeksforgeeks.org/bst",
                recommendation_priority=8
            )
            db.add_all([r1, r2])
            db.commit()

        print(f"[SUCCESS] Test Topic verified: ID={topic.id}, Name={topic.name}, EstHours={topic.estimated_hours}")

        # 2. Test Assessment Service Start
        service = AssessmentService()
        start_res = service.start_assessment(db, student.id, topic.id)
        session_id = start_res["session_id"]
        print(f"[SUCCESS] Step A: Assessment Started -> Session ID: {session_id}")
        print(f"          Initial AI Question: '{start_res['initial_message'].content}'")

        # 3. Test Multi-turn Submissions
        # Turn 1 submission
        turn1_res = service.submit_answer(
            db, 
            session_id, 
            "Binary search trees keep smaller elements in the left subtree and larger in the right."
        )
        print(f"[SUCCESS] Step B1: Turn 1 Submitted -> Is Complete: {turn1_res['is_complete']}")

        # Turn 2 submission (Detailed answer to trigger Advanced/Complete level)
        turn2_res = service.submit_answer(
            db, 
            session_id, 
            "Inorder traversal yields sorted order. Search, insert, and delete operate in O(h) time, where h is height."
        )
        print(f"[SUCCESS] Step B2: Turn 2 Submitted -> Is Complete: {turn2_res['is_complete']}")

        # 4. Check Database Persistence
        db_session = db.query(AssessmentSession).filter(AssessmentSession.id == session_id).first()
        assert db_session is not None, "Session missing in DB"
        assert db_session.status == "completed", f"Expected completed status, got {db_session.status}"
        assert db_session.predicted_level in ["Beginner", "Intermediate", "Advanced"], f"Invalid level: {db_session.predicted_level}"
        print(f"[SUCCESS] Step C: DB Persistence Verified -> Status={db_session.status}, Predicted Level={db_session.predicted_level}")

        # 5. Test Get Assessment Results (Filtering & Priority Sorting)
        results = service.get_results(db, session_id)
        print(f"[SUCCESS] Step D: Results Fetched -> Predicted Level: {results['predicted_level']}")
        print(f"          Transcript Count: {len(results['transcript'])}")
        print(f"          Recommended Resources Count: {len(results['recommended_resources'])}")
        for idx, res in enumerate(results['recommended_resources'], 1):
            print(f"            {idx}. [{res.get('level', 'N/A')}] {res['resource_name']} (Priority: {res.get('recommendation_priority')})")

        # 6. Test Study Plan Generation with Dynamic Hours & Dates
        plan = generate_study_plan(db, student.id)
        print(f"[SUCCESS] Step E: Study Plan Generated -> Sessions Count: {len(plan['sessions'])}")
        for idx, s in enumerate(plan['sessions'], 1):
            print(f"            Session {idx}: Topic ID={s['topic_id']} | Date={s['planned_date']} | Est Hours={s['estimated_hours']} | Status={s['status']}")

        print("=" * 60)
        print("ALL END-TO-END OPERATIONAL TESTS PASSED SUCCESSFULLY!")
        print("=" * 60)

    finally:
        db.close()

if __name__ == "__main__":
    run_end_to_end_tests()
