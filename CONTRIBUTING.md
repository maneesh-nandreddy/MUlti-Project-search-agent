# Contributing

## Branching

- Branch off the default branch, naming branches by type: `feature/<short-description>`, `fix/<short-description>`, `chore/<short-description>`.
- Keep branches focused on a single logical change; open a PR as soon as it's ready for review rather than stacking unrelated work.

## Commits

- Use [Conventional Commits](https://www.conventionalcommits.org/) style prefixes (`feat:`, `fix:`, `chore:`, `style:`, `docs:`, `refactor:`, `test:`), matching this repo's existing history.
- Write commit messages that explain *why* a change was made, not just what changed.

## Before opening a PR

Run the same checks CI will run:

```bash
# Backend
cd backend
pip install -r requirements-dev.txt
ruff check .
pytest -v

# Frontend
cd frontend
npm ci
npm run lint
npm run typecheck
npm run test
npm run build
```

## Pull requests

- Describe what changed and why; link any related issue.
- Keep PRs small enough to review in one pass. Split unrelated changes into separate PRs.
- Make sure CI is green before requesting review.

## Environment setup

See the [README](README.md#getting-started) for local setup instructions, including `.env` configuration for both `backend/` and `frontend/`.
