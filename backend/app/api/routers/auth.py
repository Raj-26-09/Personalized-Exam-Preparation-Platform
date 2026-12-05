from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import httpx
from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_requests
from app.core.config import settings
from app.api.deps import get_db, get_current_user
from app.schemas.auth import LoginRequest, RegisterRequest, GoogleAuthRequest, Token, UserResponse
from app.models.student import Student
from app.core.security import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/google", response_model=Token)
async def google_auth(req: GoogleAuthRequest, db: Session = Depends(get_db)):
    """Authenticate or register student securely using Google OAuth 2.0 ID token."""
    id_info = None

    # 1. Cryptographically verify Google ID token using google-auth library
    try:
        id_info = google_id_token.verify_oauth2_token(
            req.credential,
            google_requests.Request(),
            audience=settings.google_client_id if settings.google_client_id else None
        )
    except Exception as verify_err:
        # Fallback to Google tokeninfo API endpoint
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.get(f"https://oauth2.googleapis.com/tokeninfo?id_token={req.credential}")
                if res.status_code == 200:
                    id_info = res.json()
        except Exception:
            pass

    if not id_info or not isinstance(id_info, dict):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired Google authentication token."
        )

    # 2. Verify token issuer & audience
    issuer = id_info.get("iss")
    if issuer not in ["accounts.google.com", "https://accounts.google.com"]:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google token issuer mismatch."
        )

    if settings.google_client_id:
        aud = id_info.get("aud")
        if aud != settings.google_client_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Google token audience mismatch."
            )

    # 3. Extract and validate verified claims
    email = id_info.get("email")
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google account did not return a valid email address."
        )

    email_verified = id_info.get("email_verified")
    if email_verified is False or str(email_verified).lower() == "false":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google email address has not been verified."
        )

    google_id = id_info.get("sub")
    name = id_info.get("name") or id_info.get("given_name") or email.split("@")[0].capitalize()
    picture = id_info.get("picture")

    # 4. Lookup Student by google_id or verified email
    student = None
    if google_id:
        student = db.query(Student).filter(Student.google_id == google_id).first()

    if not student:
        student = db.query(Student).filter(Student.email == email).first()
        if student:
            # Link Google ID and update picture if available
            if google_id:
                student.google_id = google_id
            if picture and not student.profile_picture:
                student.profile_picture = picture
            db.commit()
            db.refresh(student)

    # 5. Create new student account if not existing (do not hardcode exam)
    if not student:
        student = Student(
            full_name=name,
            email=email,
            google_id=google_id,
            profile_picture=picture,
            hashed_password=None,
            selected_exam=None,
            role="student"
        )
        db.add(student)
        db.commit()
        db.refresh(student)

    # 6. Issue standard JWT token with role claim
    token = create_access_token(subject=student.id, role=student.role)
    return Token(
        access_token=token,
        token_type="bearer",
        user=UserResponse.model_validate(student)
    )

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    """Register a new student account (always creates 'student' role)."""
    existing = db.query(Student).filter(Student.email == req.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    student = Student(
        full_name=req.full_name,
        email=req.email,
        hashed_password=hash_password(req.password),
        college_name=req.college_name,
        degree=req.degree,
        graduation_year=req.graduation_year,
        selected_exam=req.selected_exam or "GATE CSE 2026",
        role="student"
    )
    db.add(student)
    db.commit()
    db.refresh(student)

    token = create_access_token(subject=student.id, role=student.role)
    return Token(
        access_token=token,
        token_type="bearer",
        user=UserResponse.model_validate(student)
    )

@router.post("/login", response_model=Token)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate student or admin with email and password."""
    student = db.query(Student).filter(Student.email == req.email).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Check password matching (or fallback for seed demo user)
    if student.hashed_password:
        if not verify_password(req.password, student.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password"
            )
    else:
        # If demo user didn't have password set yet, update it
        student.hashed_password = hash_password(req.password)
        db.commit()
        db.refresh(student)

    # If admin logged in, record audit log entry
    if student.role == "admin":
        try:
            from app.models.audit_log import AdminAuditLog
            audit = AdminAuditLog(
                admin_id=student.id,
                admin_email=student.email or "admin@example.com",
                action="admin_login",
                target_type="auth",
                details={"method": "password"}
            )
            db.add(audit)
            db.commit()
        except Exception:
            db.rollback()

    token = create_access_token(subject=student.id, role=student.role)
    return Token(
        access_token=token,
        token_type="bearer",
        user=UserResponse.model_validate(student)
    )

@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: Student = Depends(get_current_user)):
    """Get profile of currently authenticated student."""
    return UserResponse.model_validate(current_user)

@router.post("/logout")
def logout(current_user: Student = Depends(get_current_user)):
    """Logout current user (JWT Protected)."""
    return {"message": "Successfully logged out"}
