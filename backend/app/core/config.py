from pydantic_settings import BaseSettings
import os


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///../db/app.db"

    class Config:
        env_file = os.path.join(os.path.dirname(__file__), "..", "..", ".env")


settings = Settings()
