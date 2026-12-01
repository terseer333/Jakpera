from typing import Literal

from pydantic import BaseModel, Field

ProjectCategory = Literal["backend", "frontend", "fullstack", "ai", "tool"]


class ProjectLinks(BaseModel):
    github: str | None = None
    live: str | None = None


class Project(BaseModel):
    slug: str = Field(..., min_length=1)
    title: str = Field(..., min_length=1)
    featured: bool
    order: int
    summary: str = Field(..., min_length=1)
    highlights: list[str]
    tech: list[str]
    image: str = Field(..., min_length=1)
    links: ProjectLinks
    year: int = Field(..., ge=2000, le=2100)
    category: ProjectCategory
