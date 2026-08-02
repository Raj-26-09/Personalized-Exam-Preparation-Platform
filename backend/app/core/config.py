import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    project_name: str = "Exam Preparation Platform"
    
    # Defaults to a local sqlite database if not provided in .env
    database_url: str = Field(default="sqlite:///./test.db")
    
    # Assuming .env is at the root of 'backend' directory
    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
