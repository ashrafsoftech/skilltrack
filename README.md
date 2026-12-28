# skilltrack
Personal learning and skill development management application.

SkillTrack — *Learn with direction. Grow with purpose.*

## Current status

**Phase 0 — Foundation is complete. Phase 1 — Learning Core is complete**
(Phase 1 is pending owner approval before Phase 2 starts).

Phase 1 adds learning plan CRUD on My Learning, the Explore Roadmaps list and
Roadmap Preview with add-to-My-Learning, Learning Details with ordered skills
and topics (simple and detailed tracking), calculated skill/plan progress,
skill completion kept consistent with topics, activity entries for the approved
milestones, and the shared Modal, ConfirmDialog, form controls, ProgressBar,
StatusBadge and Toast components.

Dashboard, My Tasks, My Projects and Progress remain honest placeholders;
resources, tasks, projects, achievements, dashboard statistics and the weekly
goal belong to later phases and are not built yet.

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
```

For a Playwright browser install on a new machine: `npx playwright install chromium`.

## Folder overview

```text
docs/LEARNING_NOTES.md     learner-friendly notes for each phase
captures/phase-0/          Phase 0 full captures (history)
captures/phase-1/          Phase 1 full captures (all routes, real data, 1440/390, Light/Dark)
screenshots/               two-image Gemini review set (desktop.png, mobile.png)
e2e/                       Playwright tests, shared helpers, route list and capture scripts
public/                    static files (favicon)
index.html                 HTML entry with the pre-paint theme script
src/
  main.jsx                 creates the store with the real localStorage adapter
  app/                     App, routes, route metadata, navigation, shell layout
  components/              shared buttons, Modal, ConfirmDialog, form controls,
                           ProgressBar, StatusBadge, EmptyState, Toast, ThemeToggle
  data/roadmaps.js         frozen curated roadmaps (Frontend, Backend, UI/UX)
  features/                real learning and roadmap pages; other routes are placeholders
  storage/                 schema (+ input validation), defaults, migrations, integrity, adapter
  store/                   createAppStore/useAppStore and actions/ (plans, skills, topics, activity)
  lib/                     theme, dates, ids, selectors, skillCompletion, validation (+ tests)
  styles/                  tokens.css (Light/Dark tokens) and index.css (Tailwind + base)
  test/                    fake storage helpers for unit tests
```

`PLAN.md` records the Phase 0 and Phase 1 plans, decisions, review rounds and
deviations. `DESIGN.md` and `REVIEW.md` are owned by the global Gemini
design/review scripts and must not be edited by hand.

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
  Explore Roadmaps, Roadmap Preview and Learning Details are real Phase 1 pages;
  the remaining product routes are honest placeholders.
- **Mobile drawer:** at widths below 1024px the sidebar becomes a slide-in modal
  dialog with an accessible name, focus trap, inert background, Escape/backdrop/
  link closing and focus restoration to the menu button.
- **Phase 1 actions and validation:** `src/store/actions/` holds pure functions
  for plans, skills, topics and activity, called through methods on the store.
  `syncSkillCompletion` is the one place skill completion rules live; selectors
  calculate progress. Zod input schemas in `storage/schema.js` validate both
  store actions and form errors. Dates are compared as `YYYY-MM-DD` strings.
- **Roadmaps:** `src/data/roadmaps.js` is recursively frozen static content.
  Adding a roadmap deep-copies it with new IDs and opens the new plan; editing
  the plan never changes the roadmap source.
- **Learning Details review capture:** `npm run capture:review` uses the project
  Playwright script to add the Frontend Development roadmap through the UI,
  expand the first skill, and write only `screenshots/desktop.png` and
  `screenshots/mobile.png` (an owner-approved substitution for `shoot.mjs`,
  which has no saved data in a fresh context).
- **Gemini reviews:** the Phase 0 review covered `/settings` (two images, default
  Light theme); the Phase 1 review covered `/learning/:planId` (two images of
  the real Frontend Development plan, default Light theme, round 2 APPROVED).
  Every route, both themes, both viewports and interactions are covered by the
  `captures/` folders and Playwright tests, not by Gemini.

