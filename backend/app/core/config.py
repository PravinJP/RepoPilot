from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


ENV_FILE_PATH = Path(__file__).resolve().parent.parent.parent.parent / ".env"

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=str(ENV_FILE_PATH), env_file_encoding="utf-8")

    app_name: str = "RepoPilot Core"
    debug: bool = False
    database_url: str = "postgresql+psycopg://user:pass@localhost:5432/mydatabase"

    gemini_api_key: str = ""
    groq_api_key: str = ""
    jwt_secret_key: str = ""
    brevo_api_key: str = ""
    email_from: str = ""


settings = Settings()