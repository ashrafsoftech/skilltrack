# skilltrack
Personal learning and skill development management application.

SkillTrack — *Learn with direction. Grow with purpose.*

## Current status

**Phase 0 — Foundation is complete** (pending owner approval before Phase 1).

Phase 0 provides the technical foundation only: the Vite + React project, Tailwind
CSS and Light/Dark design tokens, the Light/Dark/System theme system, the
accessible application shell and honest placeholder routes, the Zod data schema
and storage adapter, the initial Zustand store, unit and browser tests, and
full-page captures. **No Priority 1 product features have been implemented yet.**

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
installed yet because Phase 0 has no charts.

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
npm run capture      # capture all routes into captures/phase-0/ (dev server must be running)
```

For a Playwright browser install on a new machine: `npx playwright install chromium`.

## Folder overview

```text
docs/LEARNING_NOTES.md     learner-friendly notes for each phase
captures/phase-0/          full Playwright captures (all routes, 1440/390, Light/Dark)
screenshots/               two-image Gemini review set (desktop.png, mobile.png)
e2e/                       Playwright tests, shared route list and capture script
public/                    static files (favicon)
index.html                 HTML entry with the pre-paint theme script
src/
  main.jsx                 creates the store with the real localStorage adapter
  app/                     App, routes, route metadata, navigation, shell layout
  components/              shared PageHeader, PlaceholderPage, PlaceholderCard, ButtonLink
  features/                one placeholder page per route (settings has the theme selector)
  storage/                 schema, defaults, migrations, integrity, adapter (+ tests)
  store/                   createAppStore and useAppStore (+ tests)
  lib/                     theme, dates and ids helpers (+ tests)
  styles/                  tokens.css (Light/Dark tokens) and index.css (Tailwind + base)
  test/                    fake storage helpers for unit tests
```

`PLAN.md` records the Phase 0 plan, decisions, review rounds and deviations.
`DESIGN.md` and `REVIEW.md` are owned by the global Gemini design/review scripts
and must not be edited by hand.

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
  `/progress`, `/achievements`, `/settings` and a not-found page. All except
  `/settings` are honest "Phase 0 — Placeholder" cards.
- **Mobile drawer:** at widths below 1024px the sidebar becomes a slide-in modal
  dialog with an accessible name, focus trap, inert background, Escape/backdrop/
  link closing and focus restoration to the menu button.
- **Phase 0 Gemini review:** the visual review covers only the two submitted
  images (`/settings` at 1440px and 390px in the default Light-resolved theme).
  Every route, both themes, both viewports and interactions are covered by
  `captures/phase-0/` and the Playwright tests.

