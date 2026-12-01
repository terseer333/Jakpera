import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.config import Settings, get_settings
from app.routers import contact, github, health, projects
from app.routers.contact import limiter
from app.services.content_loader import load_projects
from app.services.github_service import GithubService

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


def create_app(custom_settings: Settings | None = None) -> FastAPI:
    settings = custom_settings or get_settings()
    is_prod = settings.env.lower() == "production"

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        app.state.settings = settings
        app.state.projects = load_projects(settings.resolved_content_dir)
        app.state.github_service = GithubService(
            username=settings.github_username,
            token=settings.github_token,
        )
        logger.info("Loaded %d projects from content directory", len(app.state.projects))
        yield

    application = FastAPI(
        title="Jakpera API",
        version="1.0.0",
        lifespan=lifespan,
        docs_url=None if is_prod else "/docs",
        redoc_url=None if is_prod else "/redoc",
        openapi_url=None if is_prod else "/openapi.json",
    )

    application.state.limiter = limiter
    application.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=["*"],
    )

    application.include_router(health.router, prefix="/api")
    application.include_router(projects.router, prefix="/api")
    application.include_router(github.router, prefix="/api")
    application.include_router(contact.router, prefix="/api")

    return application


app = create_app()
