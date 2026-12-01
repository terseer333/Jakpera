from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.routers.contact import limiter


@pytest.fixture
def test_settings() -> Settings:
    content_dir = (Path(__file__).resolve().parent.parent.parent / "content").resolve()
    return Settings(
        env="development",
        allowed_origins="http://localhost:5173",
        github_username="terseer333",
        github_token="",
        resend_api_key="re_test_key",
        contact_to_email="owner@example.com",
        contact_from_email="onboarding@resend.dev",
        content_dir=str(content_dir),
    )


@pytest.fixture
def client(test_settings: Settings) -> TestClient:
    limiter.reset()
    app = create_app(test_settings)
    with TestClient(app) as test_client:
        yield test_client
    limiter.reset()
