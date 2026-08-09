import os
import sys

# Add parent directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db.session import SessionLocal, engine
from app.db.base import Base
from app.models.student import Student
from app.core.security import hash_password

def seed_demo_account():
    print("=" * 60)
    print("SEEDING DEMO STUDENT ACCOUNT INTO POSTGRESQL DATABASE")
    print("=" * 60)

    # Ensure tables exist
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        email = "demo@example.com"
        raw_password = "demo123"
        
        demo_user = db.query(Student).filter(Student.email == email).first()
        hashed_pw = hash_password(raw_password)

        if not demo_user:
            demo_user = Student(
                full_name="Demo Student",
                email=email,
                hashed_password=hashed_pw,
                college_name="Demo College",
                degree="B.Tech CSE",
                graduation_year=2027,
                selected_exam="GATE CSE 2026"
            )
            db.add(demo_user)
            db.commit()
            db.refresh(demo_user)
            print(f"[SUCCESS] Created demo account: {email} / {raw_password}")
        else:
            demo_user.full_name = "Demo Student"
            demo_user.college_name = "Demo College"
            demo_user.degree = "B.Tech CSE"
            demo_user.graduation_year = 2027
            demo_user.selected_exam = "GATE CSE 2026"
            demo_user.hashed_password = hashed_pw
            db.commit()
            db.refresh(demo_user)
            print(f"[SUCCESS] Updated existing demo account: {email} / {raw_password}")

        print(f"Student ID: {demo_user.id}")
        print(f"Hashed Password in DB: {demo_user.hashed_password[:25]}... (Salted & Hashed)")
        print("=" * 60)
    except Exception as e:
        db.rollback()
        print(f"[ERROR] Failed to seed demo account: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_demo_account()
