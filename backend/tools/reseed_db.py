import os
import sys

# Add parent directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db.session import SessionLocal
from app.models.exam import Exam
from app.models.subject import Subject
from app.models.topic import Topic
from app.services.importer.import_manager import ImportManager

def reseed_database():
    print("=" * 60)
    print("CLEANING MALFORMED EXAMS & RE-SEEDING DATABASE")
    print("=" * 60)

    db = SessionLocal()
    try:
        # Delete any malformed exams with "dtype: object" or duplicate test entries
        malformed_exams = db.query(Exam).filter(Exam.name.like("%dtype: object%")).all()
        print(f"Found {len(malformed_exams)} malformed exam records to remove.")
        for e in malformed_exams:
            db.delete(e)
        db.commit()

        # Delete any test exams with duplicate names if needed
        test_exams = db.query(Exam).filter(Exam.name == "Test Examination").all()
        if len(test_exams) > 1:
            for e in test_exams[1:]:
                db.delete(e)
            db.commit()

        # Run Curriculum Importer & Resource Importer
        manager = ImportManager(data_dir="data/excel")
        report = manager.run_all()
        print("\n[IMPORT REPORT]")
        print(report)

        # Verify Exams in DB
        exams = db.query(Exam).all()
        print(f"\n[VERIFICATION] Total Exams in DB: {len(exams)}")
        for ex in exams:
            sub_count = db.query(Subject).filter(Subject.exam_id == ex.id).count()
            print(f"  - Exam: ID={ex.id} | Code='{ex.code}' | Name='{ex.name}' | Subjects Count={sub_count}")
            # Also list subjects
            subs = db.query(Subject).filter(Subject.exam_id == ex.id).all()
            for s in subs:
                t_count = db.query(Topic).filter(Topic.subject_id == s.id).count()
                print(f"      Subject: '{s.name}' | Topics Count={t_count}")

        print("=" * 60)
        print("DATABASE RE-SEEDING & CLEANUP COMPLETE!")
        print("=" * 60)
    finally:
        db.close()

if __name__ == "__main__":
    reseed_database()
