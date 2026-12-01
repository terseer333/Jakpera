import json

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


def test_list_projects_sorted(client):
    response = client.get("/api/projects")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 4
    # Featured projects appear first, ordered ascending
    featured = [p for p in data if p["featured"]]
    assert [p["order"] for p in featured] == sorted(p["order"] for p in featured)


def test_filter_projects_featured(client):
    response = client.get("/api/projects?featured=true")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 4
    assert all(p["featured"] is True for p in data)

    response_non = client.get("/api/projects?featured=false")
    assert response_non.status_code == 200
    assert all(p["featured"] is False for p in response_non.json())


def test_filter_projects_category_and_tech(client):
    cat_res = client.get("/api/projects?category=ai")
    assert cat_res.status_code == 200
    assert all(p["category"] == "ai" for p in cat_res.json())

    tech_res = client.get("/api/projects?tech=go")
    assert tech_res.status_code == 200
    tech_data = tech_res.json()
    assert any(p["slug"] == "weddinghub" for p in tech_data)
    assert all("go" in [t.lower() for t in p["tech"]] for p in tech_data)


def test_get_project_by_slug_and_404(client):
    ok_res = client.get("/api/projects/weddinghub")
    assert ok_res.status_code == 200
    assert ok_res.json()["title"] == "WeddingHub"

    missing_res = client.get("/api/projects/does-not-exist")
    assert missing_res.status_code == 404
    assert missing_res.json() == {"detail": "Project not found"}


def test_startup_fails_fast_on_invalid_projects_json(tmp_path):
    bad_file = tmp_path / "projects.json"
    bad_file.write_text(json.dumps([{"slug": "broken"}]), encoding="utf-8")

    bad_settings = Settings(content_dir=str(tmp_path))
    app = create_app(bad_settings)
    with pytest.raises(RuntimeError, match="Invalid schema"), TestClient(app):
        pass
