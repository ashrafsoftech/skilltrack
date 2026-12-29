# skilltrack
Personal learning and skill development management application.

SkillTrack — *Learn with direction. Grow with purpose.*

## Current status

**Phase 0 — Foundation is complete (owner-approved). Phase 1 — Learning Core
is complete and owner-approved (2026-12-28). Phase 2 — Tasks and Resources is
complete and owner-approved. Phase 3 — Projects (Basic) implementation is
complete, awaiting owner approval of the phase handoff.**

Phase 1 adds learning plan CRUD on My Learning, the Explore Roadmaps list and
Roadmap Preview with add-to-My-Learning, Learning Details with ordered skills
and topics (simple and detailed tracking), calculated skill/plan progress,
skill completion kept consistent with topics, activity entries for the approved
milestones, and the shared Modal, ConfirmDialog, form controls, ProgressBar,
StatusBadge and Toast components. The owner accepted the documented
`syncSkillCompletion` fourth-parameter deviation when approving Phase 1.

Phase 2 adds the real **My Tasks** page (`/tasks`) with task create/edit/details
dialogs, completion, due dates, priority, plan/skill/topic links, filters,
sorting and overdue/upcoming indicators (today through today + 7 days inclusive
is upcoming; pending earlier is overdue; completed is neither); **Resources**
(CRUD, saved/completed status, plan/skill/topic links, external links),
read-only **Recommended Resources** matched by category (Frontend, Backend,
Design), and an **Add Task** entry point inside Learning Details. It also adds
the approved Phase 1 delete-cascade extension (resources removed; task links
cleared) and activity entries for `task-created`, `task-completed` and
`resource-completed` only.

Phase 3 adds real **My Projects** (`/projects`) and **Project page**
(`/projects/:projectId`) pages: basic project CRUD with title, description,
start/target dates, manual status, comma-separated technologies normalized
(trim, remove empties, case-insensitive dedupe keeping first capitalization),
repository/live links, calculated progress from assigned tasks, and honest
empty/not-found states. It activates the existing optional `Task.projectId`
relationship (shared TaskFormModal Project select on `/tasks` and Learning
Details Add Task, project badges on cards/details, read-only assigned tasks on
the Project page linking to `/tasks`, no project filter on `/tasks`). Project
activity logs `project-created` and `project-completed` only on a non-completed
→ completed transition; project deletion removes only the project and clears
only matching task `projectId` links while keeping tasks, learning links and
activity. Project screenshots and milestones are intentionally not built.

Dashboard, Progress and Achievements remain honest placeholders; dashboard
statistics, charts, the weekly goal, milestones, reminders and achievements
belong to later phases and are not built yet.

## Tech stack and installed versions

JavaScript (ES6+) only — no TypeScript.

| Package / tool | Installed version | Purpose |
| --- | --- | --- |
| Node.js | 24.12.0 | Runtime used for development |
| npm | 11.6.2 | Package manager |
| Git | 2.50.0.windows.2 | Version control |
| vite | 8.4.6 | Dev server and production build |
| @vitejs/plugin-react | 6.4.0 | React support in Vite |
| react / react-dom | 19.3.1 | UI library |
| react-router | 8.5.5 | Declarative routing (`BrowserRouter`, `Routes`, `Route`) |
| zustand | 5.1.1 | Application store |
| zod | 4.6.7 | Schema validation for saved data |
| tailwindcss / @tailwindcss/vite | 4.3.5 | Styling with CSS-variable tokens |
| lucide-react | 1.96.0 | Icons |
| vitest | 5.1.2 | Unit tests (Node environment) |
| @playwright/test | 1.66.1 | Browser tests and capture script |
| eslint | 10.17.0 | Linting (official Vite template tooling) |

Other official Vite template dev tools: `@eslint/js` 10.0.1,
`eslint-plugin-react-hooks` 7.1.1, `eslint-plugin-react-refresh` 0.5.8,
`globals` 17.15.1, `@types/react` 19.3.4 and `@types/react-dom` 19.3.0 (editor
hints only). Recharts is approved for the Progress page in Phase 4 and is not
installed yet because there are no charts yet.

## Commands

```bash
npm install          # install dependencies
npm run dev          # start the Vite dev server (http://localhost:5173)
npm run build        # production build into dist/
npm run preview      # preview the production build
npm run lint         # run ESLint
npm test             # run Vitest unit tests once
npm run test:watch   # run Vitest in watch mode
npm run test:e2e     # run Playwright end-to-end tests (starts/reuses dev server)
npm run capture      # capture all routes with real data into captures/phase-1/
node e2e/capture.mjs # same capture script (dev server must be running)
npm run capture:review # build the Learning Details review set in screenshots/
npm run capture:phase2 # capture all routes with real Phase 2 data into captures/phase-2/
npm run capture:review:phase2 -- A  # build the /tasks review set (Submission A)
npm run capture:review:phase2 -- B  # build the Learning Details resources review set (Submission B)
npm run capture:phase3 # capture all routes with real Phase 3 data into captures/phase-3/
npm run capture:review:phase3 -- A  # build the /projects review set (Submission A)
npm run capture:review:phase3 -- B  # build the /projects/:projectId review set (Submission B)
```

For a Playwright browser install on a new machine: `npx playwright install chromium`.

## Folder overview

```text
docs/LEARNING_NOTES.md     learner-friendly notes for each phase
captures/phase-0/          Phase 0 full captures (history)
captures/phase-1/          Phase 1 full captures (all routes, real data, 1440/390, Light/Dark)
captures/phase-2/          Phase 2 full captures (all routes, real data, 1440/390, Light/Dark)
captures/phase-3/          Phase 3 full captures (all routes, real data, 1440/390, Light/Dark)
screenshots/               two-image Gemini review set (desktop.png, mobile.png)
e2e/                       Playwright tests, shared helpers, route list and capture scripts
public/                    static files (favicon)
index.html                 HTML entry with the pre-paint theme script
src/
  main.jsx                 creates the store with the real localStorage adapter
  app/                     App, routes, route metadata, navigation, shell layout
  components/              shared buttons, Modal, ConfirmDialog, form controls,
                           ProgressBar, StatusBadge, EmptyState, Toast, ThemeToggle
  data/                    frozen curated roadmaps and recommended resources
  features/                real learning, roadmap, task, resource and project pages/components;
                           dashboard, progress and achievements are placeholders
  storage/                 schema (+ input validation), defaults, migrations, integrity, adapter
  store/                   createAppStore/useAppStore and actions/ (plans, skills, topics,
                           tasks, resources, projects, activity)
  lib/                     theme, dates, ids, selectors, skillCompletion, validation,
                           linkValidation (+ tests)
  styles/                  tokens.css (Light/Dark tokens) and index.css (Tailwind + base)
  test/                    fake storage helpers for unit tests
```

`PLAN.md` records the Phase 0, Phase 1, Phase 2 and Phase 3 plans, decisions,
review rounds and deviations. `DESIGN.md` and `REVIEW.md` are owned by the global
Gemini design/review scripts and must not be edited by hand.

## Foundation notes

- **Theme tokens:** `src/styles/tokens.css` defines role-based CSS variables for
  Light and Dark (`--bg`, `--surface`, `--fg`, `--primary`, ...). `index.css`
  exposes them as Tailwind utilities (`bg-surface`, `text-fg-muted`, ...).
  Components never use raw colour values.
- **Themes:** Light, Dark and System (default). System follows
  `prefers-color-scheme` live; manual Light/Dark override it. The resolved theme
  is set as `data-theme` and `color-scheme` on `<html>`. The inline script in
  `index.html` reads only the `skilltrack:theme` mirror (inside try/catch) before
  first paint to avoid a flash of the wrong theme.
- **Storage:** all reads/writes go through `src/storage/adapter.js`. Saved data
  uses the envelope `{ schemaVersion: 1, data }` under `skilltrack:v1`; the
  theme mirror `skilltrack:theme` is written only after a successful main save.
  Load order is: parse JSON → validate envelope → migrate → validate against the
  current Zod schema. Corrupted data is backed up to `skilltrack:v1:backup`
  first. Newer-version data, unavailable storage and failed backups pause saving
  for the session and show a persistent warning.
- **Store:** `createAppStore(adapter)` builds the Zustand store; an explicit
  subscription saves on data changes and a `pagehide` listener saves once more
  when the page closes. Transient UI state (drawer open, dismissed notice) is
  never saved.
- **Routes:** `/`, `/learning`, `/learning/:planId`, `/roadmaps`,
  `/roadmaps/:roadmapId`, `/tasks`, `/projects`, `/projects/:projectId`,
  `/progress`, `/achievements`, `/settings` and a not-found page. My Learning,
  Explore Roadmaps, Roadmap Preview, Learning Details, My Tasks, My Projects and
  the Project page are real pages; the remaining product routes are honest
  placeholders.
- **Mobile drawer:** at widths below 1024px the sidebar becomes a slide-in modal
  dialog with an accessible name, focus trap, inert background, Escape/backdrop/
  link closing and focus restoration to the menu button.
- **Phase 1 actions and validation:** `src/store/actions/` holds pure functions
  for plans, skills, topics and activity, called through methods on the store.
  `syncSkillCompletion` is the one place skill completion rules live; selectors
  calculate progress. Zod input schemas in `storage/schema.js` validate both
  store actions and form errors. Dates are compared as `YYYY-MM-DD` strings.
- **Phase 2 actions and selectors:** `tasks.js` and `resources.js` follow the
  same pure-action pattern; link ownership is checked with `lib/linkValidation.js`.
  Task selectors in `lib/selectors.js` cover overdue/upcoming boundaries
  (pending with due date before today = overdue; pending today through today+7
  inclusive = upcoming; completed neither), filters and sorting. Activity logs
  only `task-created`, `task-completed` and `resource-completed` (plus the
  Phase 1 events). Delete cascades on plans/skills/topics remove resources and
  clear task links while preserving activity; existing Phase 1 wording is kept
  when nothing else is affected.
- **Learning Details Phase 2 additions:** Resources section (add/edit/delete,
  saved/completed toggle, plan/skill/topic links, external links),
  category-matched read-only Recommended Resources (`src/data/recommendedResources.js`),
  and an Add Task entry point that opens the shared TaskFormModal pre-linked to
  the current plan (and optionally skill/topic). Task management remains on
  `/tasks`.
- **Phase 2 review capture:** `npm run capture:review:phase2 -- A|B` creates real
  data through the UI (roadmap plan, tasks, resources) and writes only
  `screenshots/desktop.png` and `screenshots/mobile.png` after clearing old
  `.png` files; A reviews `/tasks`, B reviews Learning Details resources. The
  Phase 2 review used two submissions per round, max 3 rounds.
- **Roadmaps:** `src/data/roadmaps.js` is recursively frozen static content.
  Adding a roadmap deep-copies it with new IDs and opens the new plan; editing
  the plan never changes the roadmap source. `src/data/recommendedResources.js`
  is frozen curated reference content matched by plan category.
- **Learning Details review capture (Phase 1):** `npm run capture:review` uses
  the project Playwright script to add the Frontend Development roadmap through
  the UI, expand the first skill, and write only `screenshots/desktop.png` and
  `screenshots/mobile.png` (an owner-approved substitution for `shoot.mjs`,
  which has no saved data in a fresh context).
- **Phase 3 actions, validation and progress:** `src/store/actions/projects.js`
  adds `createProject`, `updateProject` and `deleteProject` using the same pure
  pattern. `projectInputSchema` enforces required title/start date, optional
  target date on/after start (input schema only, never `projectSchema`), status
  default `planned`, comma-separated technologies normalization, and trimmed
  optional repo/live URLs with blank → `null` and no URL-format validation.
  `getProjectProgress` returns `null` with no assigned tasks and otherwise the
  rounded completed-task percentage. Project status is always manual.
- **Phase 3 task integration:** `taskInputSchema` accepts optional `projectId`;
  link ownership checks project existence. The shared `TaskFormModal` (used on
  `/tasks` and Learning Details Add Task) offers an optional Project select;
  `TaskCard` and `TaskDetailsModal` show a `Project: <title>` badge; saved
  `Task.projectId` values are preserved through load/unrelated edits. `/tasks`
  has no project filter and `/projects/:projectId` has no task-management
  controls — its read-only Assigned Tasks list links to `/tasks`.
- **Phase 3 activity and delete cascade:** activity adds `project-created` once
  on create and `project-completed` only on a non-completed → completed status
  transition (no event on revert, ordinary edits or deletion). `deleteProject`
  removes only the project, clears `projectId` only on its tasks, and keeps
  tasks, their learning links and all activity. Project delete ConfirmDialog
  wording states what is removed and kept.
- **Phase 3 review capture:** `npm run capture:review:phase3 -- A|B` creates real
  projects/tasks through the UI and writes only `screenshots/desktop.png` and
  `screenshots/mobile.png` after clearing old `.png` files; A reviews
  `/projects`, B reviews `/projects/:projectId` (two submissions per round, max 3
  rounds, per-submission verdicts recorded in `PLAN.md`).
- **Gemini reviews:** the Phase 0 review covered `/settings`; Phase 1 covered
  `/learning/:planId`; Phase 2 used two submissions per round (`/tasks` and
  Learning Details resource management), approved round 3; Phase 3 used two
  submissions per round (`/projects` and `/projects/:projectId`), both approved
  in round 2. Reviews are limited to the two Light-resolved default-theme images
  per submission; every route, both themes, both viewports, dialogs and
  interactions are covered by the `captures/` folders and Playwright tests, not
  by Gemini.

