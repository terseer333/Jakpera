from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, Request

from app.schemas.project import Project, ProjectCategory
from app.services.content_loader import sort_projects

router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("", response_model=list[Project])
def list_projects(
    request: Request,
    featured: Annotated[bool | None, Query()] = None,
    category: Annotated[ProjectCategory | None, Query()] = None,
    tech: Annotated[str | None, Query()] = None,
) -> list[Project]:
    projects: list[Project] = list(request.app.state.projects)

    if featured is not None:
        projects = [p for p in projects if p.featured is featured]

    if category is not None:
        projects = [p for p in projects if p.category == category]

    if tech is not None and tech.strip():
        needle = tech.strip().lower()
        projects = [p for p in projects if any(needle == t.lower() for t in p.tech)]

    return sort_projects(projects)


@router.get("/{slug}", response_model=Project)
def get_project(slug: str, request: Request) -> Project:
    projects: list[Project] = request.app.state.projects
    for project in projects:
        if project.slug == slug:
            return project
    raise HTTPException(status_code=404, detail="Project not found")
