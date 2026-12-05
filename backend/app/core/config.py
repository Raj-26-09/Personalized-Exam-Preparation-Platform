import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    project_name: str = "Exam Preparation Platform API"
    
    # Defaults to PostgreSQL database if not provided in .env
    database_url: str = Field(default="postgresql://postgres:postgres@localhost:5432/exam_prep_db")
    
    secret_key: str = Field(default="exam_prep_platform_secret_key_2026_super_secure_jwt")
    algorithm: str = Field(default="HS256")
    access_token_expire_minutes: int = Field(default=1440)
    cors_origins: str = Field(default="http://localhost:5173,http://127.0.0.1:5173")
    google_client_id: str | None = Field(default=None)
    gemini_api_key: str | None = Field(default=None)
    cloudinary_url: str | None = Field(default=None)
    cloudinary_cloud_name: str | None = Field(default=None)
    cloudinary_api_key: str | None = Field(default=None)
    cloudinary_api_secret: str | None = Field(default=None)
    
    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()

