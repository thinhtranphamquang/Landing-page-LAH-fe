# LAH Public FE Instructions

Before doing any task in this repo, read:

1. `PROJECT_CONTEXT.md`
2. `LAH_DESIGN_SYSTEM.md`

After reading those files, identify whether the user's task really belongs to:

- Public FE: this repo, `Landing-page-LAH-fe`
- Admin FE: sibling repo `Landing-page-LAH-admin`
- Backend: sibling repo `Landing-page-LAH-be`

Only edit this repo when the task belongs to the public landing page, store, checkout, or public-facing frontend integration.

## Project Rules

- This repo uses React + Vite with manual routing in `src/App.jsx`.
- Global styling lives in `src/styles/global.css`; prefer the existing CSS style over adding UI libraries.
- Do not add Ant Design, MUI, Tailwind, or another UI framework unless the user explicitly approves it.
- Keep the public navigation focused on `NEWS`, `MUSIC`, `VIDEO`, `NEWSLETTER`, and `STORE` unless the user asks to refactor it.
- Treat red borders, boxes, or marks in user screenshots as annotations only, not UI to copy.
- Use `LAH_DESIGN_SYSTEM.md` for typography, color, News carousel, section snapping, media, and responsive rules.
- Run `npm run build` after code changes unless the change is docs-only.

## Git Safety

- The worktree may contain unrelated user or generated changes. Do not revert them.
- Stage and commit only files relevant to the current task.
