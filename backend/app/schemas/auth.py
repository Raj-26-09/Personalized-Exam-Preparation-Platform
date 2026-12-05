import uuid
from typing import Optional
from pydantic import BaseModel, EmailStr

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"

class TokenData(BaseModel):
    user_id: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class RegisterRequest(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    college_name: Optional[str] = None
    degree: Optional[str] = None
    graduation_year: Optional[int] = None
    selected_exam: Optional[str] = "GATE CSE 2026"

class GoogleAuthRequest(BaseModel):
    credential: str

class UserResponse(BaseModel):
    id: uuid.UUID
    email: Optional[str] = None
    full_name: str
    college_name: Optional[str] = None
    degree: Optional[str] = None
    graduation_year: Optional[int] = None
    selected_exam: Optional[str] = None
    profile_picture: Optional[str] = None
    role: str = "student"

    class Config:
        from_attributes = True
