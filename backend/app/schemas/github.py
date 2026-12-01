from pydantic import BaseModel


class LanguageStat(BaseModel):
    name: str
    percent: float


class GithubStatsResponse(BaseModel):
    username: str
    public_repos: int
    followers: int
    total_stars: int
    top_languages: list[LanguageStat]
    contributions_last_year: int | None
    updated_at: str
