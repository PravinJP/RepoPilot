from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


ENV_FILE_PATH = Path(__file__).resolve().parent.parent.parent.parent / ".env"

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=str(ENV_FILE_PATH), env_file_encoding="utf-8")

    app_name: str = "RepoPilot Core"
    debug: bool = False
    database_url: str = "postgresql+psycopg://neondb_owner:npg_IXQEF5PHnZ2h@ep-rapid-dawn-bdy0ul3x-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
    gemini_api_key: str = ""
    groq_api_key: str = ""


settings = Settings()