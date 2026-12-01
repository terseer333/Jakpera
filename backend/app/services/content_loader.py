import json
from pathlib import Path

from pydantic import TypeAdapter, ValidationError

from app.schemas.project import Project

_PROJECT_LIST_ADAPTER = TypeAdapter(list[Project])


def load_projects(content_dir: Path) -> list[Project]:
    """Load and validate projects.json from the shared content directory."""
    projects_path = content_dir / "projects.json"
    if not projects_path.is_file():
        raise RuntimeError(f"Missing required content file: {projects_path}")

    try:
        raw_data = json.loads(projects_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"Invalid JSON in {projects_path}: {exc}") from exc

    try:
        projects = _PROJECT_LIST_ADAPTER.validate_python(raw_data)
    except ValidationError as exc:
        raise RuntimeError(f"Invalid schema in {projects_path}: {exc}") from exc

    return sort_projects(projects)


def sort_projects(projects: list[Project]) -> list[Project]:
    """Sort by featured desc, order asc, year desc."""
    return sorted(
        projects,
        key=lambda p: (not p.featured, p.order, -p.year),
    )
