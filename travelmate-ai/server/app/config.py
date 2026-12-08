
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "TravelMate AI API"
    environment: str = "development"

    frontend_origins: str = (
        "http://localhost:5173,"
        "http://127.0.0.1:5173"
    )

    supabase_url: str
    supabase_publishable_key: str

    gemini_api_key: str
    gemini_model: str = "gemini-3.5-flash-lite"
    gemini_fallback_model: str | None = None
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False
    )


settings = Settings()
