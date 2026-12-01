from fastapi import APIRouter, HTTPException, Request

from app.schemas.github import GithubStatsResponse
from app.services.github_service import GithubUnavailableError

router = APIRouter(prefix="/github", tags=["github"])


@router.get("/stats", response_model=GithubStatsResponse)
async def get_github_stats(request: Request) -> GithubStatsResponse:
    service = request.app.state.github_service
    try:
        return await service.get_stats()
    except GithubUnavailableError as exc:
        raise HTTPException(status_code=503, detail="GitHub stats unavailable") from exc
