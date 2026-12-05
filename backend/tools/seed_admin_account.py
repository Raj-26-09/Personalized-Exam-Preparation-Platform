import os
import sys

# Add parent directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db.session import SessionLocal, engine
from app.db.base import Base
from app.models.student import Student
from app.models.audit_log import AdminAuditLog
from app.core.security import hash_password

def seed_admin_account(
    email: str = os.getenv("ADMIN_EMAIL", "admin@example.com"),
    raw_password: str = os.getenv("ADMIN_PASSWORD", "admin123"),
    full_name: str = "Platform Administrator"
):
    print("=" * 60)
    print("SEEDING ADMIN ACCOUNT INTO POSTGRESQL DATABASE")
    print("=" * 60)

    # Ensure tables exist
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        admin_user = db.query(Student).filter(Student.email == email).first()
        hashed_pw = hash_password(raw_password)

        if not admin_user:
            admin_user = Student(
                full_name=full_name,
                email=email,
                hashed_password=hashed_pw,
                college_name="PrepAI Admin Headquarters",
                degree="System Administrator",
                graduation_year=2026,
                selected_exam="GATE CSE 2026",
                role="admin"
            )
            db.add(admin_user)
            db.commit()
            db.refresh(admin_user)
            print(f"[SUCCESS] Created new admin account:")
            print(f"  Email:    {email}")
            print(f"  Password: {raw_password}")
            print(f"  Role:     {admin_user.role}")
        else:
            admin_user.full_name = full_name
            admin_user.role = "admin"
            admin_user.hashed_password = hashed_pw
            db.commit()
            db.refresh(admin_user)
            print(f"[SUCCESS] Updated existing account to admin:")
            print(f"  Email:    {email}")
            print(f"  Password: {raw_password}")
            print(f"  Role:     {admin_user.role}")

        # Record admin seed audit log
        audit = AdminAuditLog(
            admin_id=admin_user.id,
            admin_email=admin_user.email,
            action="seed_admin_account",
            target_type="student",
            target_id=str(admin_user.id),
            details={"notes": "Seeded via tools/seed_admin_account.py"}
        )
        db.add(audit)
        db.commit()

        print(f"Admin ID: {admin_user.id}")
        print("=" * 60)
        return admin_user
    except Exception as e:
        db.rollback()
        print(f"[ERROR] Failed to seed admin account: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_admin_account()
