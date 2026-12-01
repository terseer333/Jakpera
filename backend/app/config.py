from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    env: str = "development"
    allowed_origins: str = "http://localhost:5173"
    github_username: str = "terseer333"
    github_token: str = ""
    resend_api_key: str = ""
    contact_to_email: str = ""
    contact_from_email: str = "onboarding@resend.dev"
    content_dir: str = "../content"

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]

    @property
    def resolved_content_dir(self) -> Path:
        raw = Path(self.content_dir)
        if raw.is_absolute():
            return raw
        backend_root = Path(__file__).resolve().parent.parent
        return (backend_root / raw).resolve()


@lru_cache
def get_settings() -> Settings:
    return Settings()
