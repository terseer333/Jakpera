# Architectural & Implementation Decisions

Any deviation from the Jakpera Portfolio Build Specification (v1) is recorded here with its rationale.

## 1. Project Image Format (`.webp` instead of `.png`)
- **Spec reference**: §4 (`projects.json` example shows `/images/projects/weddinghub.png`) vs §9 ("Project images are WebP/AVIF, lazy-loaded below the fold, with explicit width/height").
- **Decision**: Use `.webp` images (`/images/projects/*.webp`) in `content/projects.json` and `frontend/public/images/projects/`.
- **Rationale**: Satisfies the §9 Performance requirement for WebP/AVIF project images while keeping asset payloads minimal.
