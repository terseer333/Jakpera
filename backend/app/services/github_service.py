import asyncio
import logging
import time
from datetime import UTC, datetime, timedelta

import httpx

from app.schemas.github import GithubStatsResponse, LanguageStat

logger = logging.getLogger(__name__)

GITHUB_API_BASE = "https://api.github.com"
CACHE_TTL_SECONDS = 3600
FAILURE_COOLDOWN_SECONDS = 600
MAX_LANGUAGE_REPOS = 30
TOP_LANGUAGES_LIMIT = 6

_CONTRIBUTIONS_QUERY = """
query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
      }
    }
  }
}
"""


class GithubUnavailableError(Exception):
    """Raised when GitHub stats cannot be fetched and no cached data exists."""


class GithubService:
    def __init__(
        self,
        username: str,
        token: str = "",
        ttl_seconds: int = CACHE_TTL_SECONDS,
        failure_cooldown_seconds: int = FAILURE_COOLDOWN_SECONDS,
    ):
        self.username = username
        self.token = token.strip()
        self.ttl_seconds = ttl_seconds
        self.failure_cooldown_seconds = failure_cooldown_seconds
        self._cached_stats: GithubStatsResponse | None = None
        self._cached_at: float = 0.0
        self._last_failure_at: float | None = None
        self._lock = asyncio.Lock()

    def _headers(self) -> dict[str, str]:
        headers = {
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "jakpera-portfolio-api",
        }
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        return headers

    def _is_cache_fresh(self) -> bool:
        return (
            self._cached_stats is not None
            and (time.monotonic() - self._cached_at) < self.ttl_seconds
        )

    def _in_failure_cooldown(self) -> bool:
        return (
            self._last_failure_at is not None
            and (time.monotonic() - self._last_failure_at) < self.failure_cooldown_seconds
        )

    def _fallback_or_raise(self, cause: Exception | None = None) -> GithubStatsResponse:
        if self._cached_stats is not None:
            return self._cached_stats
        if cause is not None:
            raise GithubUnavailableError("GitHub stats unavailable") from cause
        raise GithubUnavailableError("GitHub stats unavailable")

    async def get_stats(self) -> GithubStatsResponse:
        if self._is_cache_fresh():
            assert self._cached_stats is not None
            return self._cached_stats

        if self._in_failure_cooldown():
            return self._fallback_or_raise()

        async with self._lock:
            if self._is_cache_fresh():
                assert self._cached_stats is not None
                return self._cached_stats

            if self._in_failure_cooldown():
                return self._fallback_or_raise()

            try:
                stats = await self._fetch_from_github()
            except Exception as exc:
                logger.warning("Failed to refresh GitHub stats: %s", type(exc).__name__)
                self._last_failure_at = time.monotonic()
                return self._fallback_or_raise(exc)

            self._cached_stats = stats
            self._cached_at = time.monotonic()
            self._last_failure_at = None
            return stats

    async def _fetch_from_github(self) -> GithubStatsResponse:
        headers = self._headers()
        async with httpx.AsyncClient(timeout=6.0, headers=headers) as client:
            user_resp = await client.get(f"{GITHUB_API_BASE}/users/{self.username}")
            user_resp.raise_for_status()
            user_data = user_resp.json()

            repos_resp = await client.get(
                f"{GITHUB_API_BASE}/users/{self.username}/repos",
                params={"per_page": 100, "type": "owner", "sort": "updated"},
            )
            repos_resp.raise_for_status()
            repos_data = repos_resp.json()

            owned_repos = [repo for repo in repos_data if not repo.get("fork", False)]
            total_stars = sum(int(repo.get("stargazers_count", 0)) for repo in owned_repos)

            cutoff = datetime.now(UTC) - timedelta(days=730)
            recent_repos = [
                repo for repo in owned_repos if self._is_recently_updated(repo, cutoff)
            ][:MAX_LANGUAGE_REPOS]

            top_languages = await self._compute_top_languages(client, recent_repos)
            contributions_last_year = (
                await self._fetch_contributions(client) if self.token else None
            )

        return GithubStatsResponse(
            username=user_data.get("login", self.username),
            public_repos=int(user_data.get("public_repos", 0)),
            followers=int(user_data.get("followers", 0)),
            total_stars=total_stars,
            top_languages=top_languages,
            contributions_last_year=contributions_last_year,
            updated_at=datetime.now(UTC).isoformat(),
        )

    @staticmethod
    def _is_recently_updated(repo: dict, cutoff: datetime) -> bool:
        raw_ts = repo.get("updated_at")
        if not raw_ts:
            return False
        try:
            parsed = datetime.fromisoformat(raw_ts.replace("Z", "+00:00"))
        except ValueError:
            return False
        return parsed >= cutoff

    async def _compute_top_languages(
        self, client: httpx.AsyncClient, repos: list[dict]
    ) -> list[LanguageStat]:
        totals: dict[str, int] = {}
        for repo in repos:
            lang_url = repo.get("languages_url")
            if not lang_url:
                continue
            resp = await client.get(lang_url)
            resp.raise_for_status()
            lang_map = resp.json()
            for lang_name, byte_count in lang_map.items():
                totals[lang_name] = totals.get(lang_name, 0) + int(byte_count)

        grand_total = sum(totals.values())
        if grand_total <= 0:
            return []

        ranked = sorted(totals.items(), key=lambda item: item[1], reverse=True)[
            :TOP_LANGUAGES_LIMIT
        ]
        return [
            LanguageStat(name=name, percent=round((count / grand_total) * 100, 1))
            for name, count in ranked
        ]

    async def _fetch_contributions(self, client: httpx.AsyncClient) -> int | None:
        try:
            resp = await client.post(
                f"{GITHUB_API_BASE}/graphql",
                json={"query": _CONTRIBUTIONS_QUERY, "variables": {"login": self.username}},
            )
            resp.raise_for_status()
            payload = resp.json()
            total = (
                payload.get("data", {})
                .get("user", {})
                .get("contributionsCollection", {})
                .get("contributionCalendar", {})
                .get("totalContributions")
            )
            return int(total) if total is not None else None
        except Exception as exc:
            logger.warning("Failed to fetch GitHub contributions: %s", type(exc).__name__)
            return None
