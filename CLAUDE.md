# SkillTrack: Project Instructions

These rules apply to this project only. The owner's global `CLAUDE.md` and the `WORKFLOW.md` it imports still apply and are not repeated here. This file adds SkillTrack's own requirements and extra approval stops. It never removes a global rule, and if it ever disagrees with the global workflow about how the Gemini steps work, the global workflow wins.

## Read First

Before starting work, read:

- `docs/planning/PRODUCT.md` — what SkillTrack is.
- `docs/planning/FEATURES.md` — requirements and priorities.
- `docs/planning/DESIGN_BRIEF.md` — how it should look.
- `docs/planning/TECHNICAL_PLAN.md` — the approved architecture and phases.
- The instruction file for the current phase (`docs/planning/PHASE_0_INSTRUCTIONS.md`, and so on).

If these documents conflict with each other or with this file, stop and ask the owner. Do not guess or silently choose one interpretation.

## Approved Stack

Vite, React, JavaScript (ES6+), React Router, Zustand, Tailwind CSS with CSS-variable tokens, Zod, Recharts, lucide-react, Vitest, Playwright and npm.

**No TypeScript.**

Do not add a dependency, backend, database, authentication, deployment or paid service without the owner's approval.

## Architecture Protection

The details are in `TECHNICAL_PLAN.md`. Do not change the architecture, data model or storage design without the owner's approval.

In particular:

- Only the storage adapter writes to `localStorage`. The pre-paint theme script only reads from it.
- The Zod schemas are the single source of truth for the data shape.
- Progress is calculated, never stored.
- Components use theme tokens, never raw colour values.
- Do not add controls that do nothing or invent data.
- Keep code small, plain and commented so the owner can learn from it.
- Each phase adds a section to `docs/LEARNING_NOTES.md`.

## Phase Boundaries

Work on one phase at a time, exactly as its instruction file says.

Do not start the next phase, or any Priority 2 or Priority 3 feature from `FEATURES.md`, until the owner approves the current phase.

At the end of each phase, stop and report what was completed, what was tested, any outstanding issues and what requires the owner's approval.

## File Ownership

- **Claude Code may edit freely:** source code under `src/`, `public/`, `index.html`, configuration files (such as `package.json` and `vite.config.*`), `e2e/` tests, `captures/` and `.gitignore`. All edits must remain within the approved phase and requirements.
- **Claude Code creates and maintains:** `PLAN.md`, `README.md` and `docs/LEARNING_NOTES.md`.
- **Claude Code never writes or edits:** `DESIGN.md` and `REVIEW.md`. These belong to the global design and review scripts. If Gemini design is unavailable, stop and ask the owner rather than writing `DESIGN.md` yourself. `REVIEW.md` is conditional: the review script may not produce one for every result, so never assume it exists.
- **Claude Code never overwrites or deletes without the owner's approval:** `docs/planning/PRODUCT.md`, `docs/planning/FEATURES.md`, `docs/planning/DESIGN_BRIEF.md`, `docs/planning/TECHNICAL_PLAN.md`, the current phase's instruction file in `docs/planning/`, and this file.
- **There is no project-level `WORKFLOW.md`.** The owner's global `WORKFLOW.md`, located outside this project at `C:\Users\ADMIN\.claude\workflow\WORKFLOW.md`, already applies automatically. Do not create one here or copy the global one into this project.
- The global `CLAUDE.md`, global `WORKFLOW.md` and the scripts they name are read-only from this project. Never modify, copy or move them.

## Ask the Owner Before

- Changing the stack, architecture or data model.
- Adding a dependency.
- Condensing, skipping or reinterpreting a requirement in the documents above.
- Making any decision that the documents do not settle.
- Overwriting or deleting any protected file.

Do not treat silence or the absence of an instruction as approval.

## Public Repository

The GitHub repository is public.

Never commit secrets, API keys, credentials, `.env` files or personal data. Check files before committing to ensure they do not contain sensitive information.