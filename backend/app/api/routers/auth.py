from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.schemas.auth import LoginRequest, RegisterRequest, Token, UserResponse
from app.models.student import Student
from app.core.security import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    """Register a new student account."""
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
        selected_exam=req.selected_exam or "GATE CSE 2026"
    )
    db.add(student)
    db.commit()
    db.refresh(student)

    token = create_access_token(subject=student.id)
    return Token(
        access_token=token,
        token_type="bearer",
        user=UserResponse.model_validate(student)
    )

@router.post("/login", response_model=Token)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate student with email and password."""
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

    token = create_access_token(subject=student.id)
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
