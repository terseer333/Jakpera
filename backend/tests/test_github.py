import asyncio
from datetime import UTC, datetime, timedelta

import httpx
import pytest
import respx
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.services.github_service import GithubService, GithubUnavailableError


def _iso_days_ago(days: int) -> str:
    return (datetime.now(UTC) - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")


@respx.mock
def test_github_stats_success_and_cache(client):
    user_route = respx.get("https://api.github.com/users/terseer333").mock(
        return_value=httpx.Response(
            200,
            json={"login": "terseer333", "public_repos": 12, "followers": 9},
        )
    )
    repos_route = respx.get("https://api.github.com/users/terseer333/repos").mock(
        return_value=httpx.Response(
            200,
            json=[
                {
                    "name": "weddinghub",
                    "fork": False,
                    "stargazers_count": 5,
                    "updated_at": _iso_days_ago(10),
                    "languages_url": "https://api.github.com/repos/terseer333/weddinghub/languages",
                },
                {
                    "name": "forked-repo",
                    "fork": True,
                    "stargazers_count": 99,
                    "updated_at": _iso_days_ago(5),
                    "languages_url": "https://api.github.com/repos/terseer333/forked-repo/languages",
                },
                {
                    "name": "old-repo",
                    "fork": False,
                    "stargazers_count": 2,
                    "updated_at": _iso_days_ago(900),
                    "languages_url": "https://api.github.com/repos/terseer333/old-repo/languages",
                },
            ],
        )
    )
    respx.get("https://api.github.com/repos/terseer333/weddinghub/languages").mock(
        return_value=httpx.Response(200, json={"Go": 8000, "HTML": 2000})
    )

    first = client.get("/api/github/stats")
    assert first.status_code == 200
    body = first.json()
    assert body["username"] == "terseer333"
    assert body["public_repos"] == 12
    assert body["followers"] == 9
    assert body["total_stars"] == 7
    assert body["contributions_last_year"] is None
    assert body["top_languages"] == [
        {"name": "Go", "percent": 80.0},
        {"name": "HTML", "percent": 20.0},
    ]

    # Second call uses in-memory cache without re-querying GitHub
    second = client.get("/api/github/stats")
    assert second.status_code == 200
    assert user_route.call_count == 1
    assert repos_route.call_count == 1


@respx.mock
def test_github_stats_with_token_and_stale_cache_fallback(test_settings):
    token_settings = Settings(
        **{
            **test_settings.model_dump(),
            "github_token": "ghp_test_token",
        }
    )
    respx.get("https://api.github.com/users/terseer333").mock(
        return_value=httpx.Response(
            200, json={"login": "terseer333", "public_repos": 4, "followers": 3}
        )
    )
    respx.get("https://api.github.com/users/terseer333/repos").mock(
        return_value=httpx.Response(200, json=[])
    )
    respx.post("https://api.github.com/graphql").mock(
        return_value=httpx.Response(
            200,
            json={
                "data": {
                    "user": {
                        "contributionsCollection": {
                            "contributionCalendar": {"totalContributions": 215}
                        }
                    }
                }
            },
        )
    )

    app = create_app(token_settings)
    with TestClient(app) as token_client:
        ok_resp = token_client.get("/api/github/stats")
        assert ok_resp.status_code == 200
        assert ok_resp.json()["contributions_last_year"] == 215

        # Expire cache and simulate GitHub outage -> fallback to cached value
        app.state.github_service._cached_at = float("-inf")
        respx.get("https://api.github.com/users/terseer333").mock(return_value=httpx.Response(500))
        fallback_resp = token_client.get("/api/github/stats")
        assert fallback_resp.status_code == 200
        assert fallback_resp.json()["contributions_last_year"] == 215


@respx.mock
def test_github_stats_503_and_failure_cooldown(client):
    user_route = respx.get("https://api.github.com/users/terseer333").mock(
        return_value=httpx.Response(503)
    )

    first = client.get("/api/github/stats")
    assert first.status_code == 503
    assert first.json() == {"detail": "GitHub stats unavailable"}
    assert user_route.call_count == 1

    # Immediate retry within the 10-minute cooldown must NOT hit GitHub again
    second = client.get("/api/github/stats")
    assert second.status_code == 503
    assert user_route.call_count == 1


@respx.mock
def test_github_failure_cooldown_serves_stale_cache_without_retrying(test_settings):
    user_route = respx.get("https://api.github.com/users/terseer333").mock(
        return_value=httpx.Response(
            200, json={"login": "terseer333", "public_repos": 2, "followers": 1}
        )
    )
    respx.get("https://api.github.com/users/terseer333/repos").mock(
        return_value=httpx.Response(200, json=[])
    )

    app = create_app(test_settings)
    with TestClient(app) as local_client:
        assert local_client.get("/api/github/stats").status_code == 200
        assert user_route.call_count == 1

        # Force cache expiry and fail the refresh
        app.state.github_service._cached_at = float("-inf")
        user_route.mock(return_value=httpx.Response(502))
        assert local_client.get("/api/github/stats").status_code == 200
        assert user_route.call_count == 2

        # Subsequent stale-cache requests during 10-minute cooldown must not retry GitHub
        assert local_client.get("/api/github/stats").status_code == 200
        assert local_client.get("/api/github/stats").status_code == 200
        assert user_route.call_count == 2


@pytest.mark.asyncio
async def test_github_concurrent_requests_single_fetch(monkeypatch):
    service = GithubService(username="terseer333")
    fetch_calls = 0

    async def slow_fetch():
        nonlocal fetch_calls
        fetch_calls += 1
        await asyncio.sleep(0.05)
        from app.schemas.github import GithubStatsResponse

        return GithubStatsResponse(
            username="terseer333",
            public_repos=5,
            followers=2,
            total_stars=3,
            top_languages=[],
            contributions_last_year=None,
            updated_at=datetime.now(UTC).isoformat(),
        )

    monkeypatch.setattr(service, "_fetch_from_github", slow_fetch)

    results = await asyncio.gather(*(service.get_stats() for _ in range(5)))
    assert fetch_calls == 1
    assert all(r.username == "terseer333" for r in results)


@pytest.mark.asyncio
async def test_github_cooldown_resets_after_window(monkeypatch):
    service = GithubService(username="terseer333", failure_cooldown_seconds=1)
    attempts = 0

    async def fail_then_succeed():
        nonlocal attempts
        attempts += 1
        if attempts == 1:
            raise RuntimeError("boom")
        from app.schemas.github import GithubStatsResponse

        return GithubStatsResponse(
            username="terseer333",
            public_repos=1,
            followers=0,
            total_stars=0,
            top_languages=[],
            contributions_last_year=None,
            updated_at=datetime.now(UTC).isoformat(),
        )

    monkeypatch.setattr(service, "_fetch_from_github", fail_then_succeed)

    with pytest.raises(GithubUnavailableError):
        await service.get_stats()

    # Still within cooldown
    with pytest.raises(GithubUnavailableError):
        await service.get_stats()
    assert attempts == 1

    # Simulate cooldown elapsed
    assert service._last_failure_at is not None
    service._last_failure_at -= 2.0
    result = await service.get_stats()
    assert attempts == 2
    assert result.username == "terseer333"
