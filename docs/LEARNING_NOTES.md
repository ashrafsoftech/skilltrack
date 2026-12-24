# SkillTrack — Learning Notes

These notes explain what each phase builds and how the pieces connect. They are
written for a learner: read them alongside the code. Phase 0 covers the
foundation only — there are no product features yet.

## Phase 0 — Foundation

### 1. How the project is put together (Vite + React)

- `index.html` is the single HTML page. It contains `<div id="root"></div>` and
  loads `/src/main.jsx` as a module.
- `src/main.jsx` is the entry point. It creates the storage adapter, creates the
  Zustand store from that adapter, and renders `<App />` inside a React context
  provider. It also imports `src/styles/index.css`, which brings in Tailwind and
  the design tokens.
- `src/app/App.jsx` keeps the document theme in sync with the store and wraps
  the app in `BrowserRouter`.
- `src/app/AppShell.jsx` is the layout used by every page: desktop sidebar, top
  bar, storage notice, main content and the mobile drawer.
- `src/app/routeConfig.js` lists every route with its title, optional breadcrumb
  parent and page component. `src/app/routes.jsx` turns that list into React
  Router `<Route>` elements. The top bar reuses the same list to show the current
  page context, so navigation and page titles never drift apart.

**Concept:** React Router's declarative style (`BrowserRouter`, `Routes`,
`Route`) lets each URL map to one component. The sidebar uses `NavLink`, which
automatically adds `aria-current="page"` to the active link.

### 2. Design tokens and themes

- `src/styles/tokens.css` holds CSS custom properties (variables) such as
  `--bg`, `--surface`, `--fg`, `--primary`, `--border` and `--danger`. Each role
  has one value for Light and one for Dark under `[data-theme="light"]` and
  `[data-theme="dark"]`.
- `src/styles/index.css` starts with `@import "tailwindcss";` and maps those
  variables to Tailwind theme colours inside `@theme inline`:
  `--color-surface: var(--surface);` makes `bg-surface` and `text-surface`
  utilities. Because the utilities point at the variables, switching
  `data-theme` re-themes every component without `dark:` classes.
- **Why role names?** A component asks for `surface` or `danger`, not for a
  hex code. If the palette changes later, only `tokens.css` changes.

**Concept:** Tailwind CSS v4 is configured through CSS instead of a
`tailwind.config.js` file. The Vite plugin (`@tailwindcss/vite`) scans the source
files and generates only the utility classes that are used.

### 3. The theme system (Light, Dark, System)

- `src/lib/theme.js` has `resolveTheme(preference, systemPrefersDark)`, a pure
  function: `light` and `dark` return themselves; `system` (and anything
  unexpected) follows the device preference. `applyTheme` sets `data-theme` and
  `color-scheme` on `<html>`.
- `App.jsx` uses `window.matchMedia('(prefers-color-scheme: dark)')`. While
  System is selected it listens for `change` events so the app updates live when
  the operating system switches. A manual Light or Dark choice skips the
  listener.
- **No flash of the wrong theme:** React cannot run before the first paint, so
  `index.html` has a tiny inline script. It reads only the `skilltrack:theme`
  mirror written by the storage adapter, wraps every storage access (including
  reading `window.localStorage`) in `try/catch`, and falls back to System.
- The `SettingsPage` theme selector is a `radiogroup` of three buttons with
  `role="radio"` and `aria-checked`. Arrow keys move between options, like a
  native radio group.

**Concept:** `prefers-color-scheme` is a media query; `MediaQueryList` fires a
`change` event when the user changes their device appearance. `color-scheme`
tells the browser whether native controls and scrollbars should be light or dark.

### 4. The Zod schema (`src/storage/schema.js`)

- Zod describes the exact shape of every saved entity: plans, skills, topics,
  tasks, resources, projects, activity and settings. The schemas are the single
  source of truth — validation, migration checks and the adapter all use them.
- `planSchema.parse(...)` throws on invalid data; `safeParse(...)` returns
  `{ success, data }` or `{ success: false, error }` without throwing. The
  adapter uses `safeParse` so bad saved data never crashes the app.
- Two link rules are enforced with `superRefine`:
  - a `topicId` requires a `skillId`
  - a `skillId` requires a `planId`
  These apply to both tasks and resources. The deeper rule (the skill really
  belongs to that plan) needs to look at other collections, so it is checked by
  `findDanglingReferences` and kept true by future actions.
- `envelopeSchema` validates only the outer wrapper `{ schemaVersion, data }`.
  That lets the adapter migrate old inner data before validating it against the
  current schema.
- **JSDoc `@typedef` blocks** describe the same shapes for editor hints, with
  no TypeScript.

**Concept:** A schema is a contract. `schemaVersion` lets the app change that
contract safely over time.

### 5. Defaults, migrations and integrity

- `defaults.js` exports `createDefaultData()`, which returns a brand-new empty
  data object every time (so two calls never share nested objects). Settings
  start with `theme: 'system'`, an empty profile name, weekly goal target `5`,
  reminders enabled and reserved `learningPreferences`.
- `migrations.js` maps a schema version to a function that upgrades data from
  version N to N + 1. Version 1 has no migrations yet. `migrateData` runs them in
  order and throws if one is missing; a throwing migration is treated as
  corrupted data.
- `integrity.js` exports `findDanglingReferences(data)`. It reports:
  - `missing` — a link points at a plan, skill, topic or project that does not
    exist
  - `mismatch` — a task/resource `skillId` belongs to a different plan than its
    `planId`, or its `topicId` belongs to a different skill than its `skillId`
  It is a helper for tests and development assertions, **not** a load-time gate.

### 6. The storage adapter (`src/storage/adapter.js`)

All reads and writes go through `createStorageAdapter(getStorage)`.

- **Why a getter?** Reading `window.localStorage` can itself throw when storage
  is blocked. Passing `() => window.localStorage` lets the adapter call it inside
  `try/catch`. Tests pass `() => fakeStorage` and need no browser or jsdom.
- **Load order (important):**
  1. Get storage and read the raw text, both inside `try/catch`.
  2. Parse JSON.
  3. Validate only the envelope (`schemaVersion` is a whole number ≥ 1 and
     `data` is an object).
  4. If `schemaVersion` is newer than the app supports, stop: newer-version case.
  5. Run migrations from the saved version to the current version.
  6. Validate the migrated data against `appDataSchema`.
  7. Return validated data.
- **Five storage situations:**

  | Situation | What happens | `storageStatus` |
  | --- | --- | --- |
  | First launch | Storage readable, nothing saved → defaults | `ok` |
  | Corrupted data | Raw text backed up to `skilltrack:v1:backup`, then defaults | `recovered`, or `save-failed` if the backup fails |
  | Newer-version data | Original untouched, no backup, saving paused | `newer-version` |
  | Storage unavailable | Run in memory, no backup, saving paused | `unavailable` |
  | Save failure | Keep memory, warn, retry on next change | `save-failed` |

- **Saving pause:** after newer-version data, unavailable storage or a failed
  backup, `save()` returns `false` immediately and never writes again for that
  session. Nothing in the app can lift the pause; reloading starts a new session.
- **Failed backup:** the original corrupted text is left untouched and saving is
  paused, so defaults never overwrite it.
- **Theme mirror:** the main data is the source of truth for the theme. After
  the main save succeeds, the adapter writes `data.settings.theme` to
  `skilltrack:theme` (used only by the pre-paint script). If the main save fails,
  the mirror is not touched. If only the mirror write fails, `save()` still
  returns `true` and the storage status does not change.
- **Future backend:** a second adapter with the same `load()` and `save()`
  functions could replace localStorage; the store and components would not
  change.

**Concept:** Separating "what data looks like" (schema), "how it changes over
versions" (migrations) and "how it is stored" (adapter) keeps each file small and
testable.

### 7. The Zustand store (`src/store/useAppStore.js`)

- `createAppStore(adapter, options)` calls `adapter.load()` once, then creates a
  vanilla Zustand store with:
  - `data` — the persisted application data
  - `storageStatus` — the status returned by the adapter
  - UI state that is never saved: `storageNoticeDismissed`, `isMobileNavOpen`
  - actions: `setTheme`, `dismissStorageNotice`, `openMobileNav`,
    `closeMobileNav`
- **Explicit saving:** `store.subscribe((state, previous) => ...)` compares
  `state.data` with `previous.data`. Only a new data object triggers
  `adapter.save(data)`. Opening the drawer or dismissing a notice does not save.
- **Status updates:** a successful save clears `save-failed` back to `ok`. A
  failed save sets `save-failed`, except in paused sessions (`newer-version`,
  `unavailable`), which keep their own status.
- **Page-close save:** a `pagehide` listener saves the current data once more
  when the page closes. Tests inject a fake event target because Node has no
  `window`.
- React components read the store through the `useAppStore(selector)` hook and
  `AppStoreContext`. `main.jsx` creates the one real store instance.
- Zustand's built-in `persist` middleware is deliberately not used, so the
  validation, backup and migration steps stay visible in `adapter.js`.

**Concept:** A store is a single object holding state plus functions that change
it. `useStore(store, selector)` subscribes a component to just the slice it
needs, so it re-renders only when that slice changes.

### 8. The application shell and mobile drawer

- `Sidebar` is visible at 1024px and wider (`lg:` in Tailwind) and is hidden on
  smaller screens.
- `TopBar` shows page context (a title, or a breadcrumb on detail routes) on
  desktop, and a menu button plus the page title on mobile. Phase 0 has no
  search, notification or profile controls because they would do nothing yet.
- `MobileNav` is a slide-in drawer. While open it is a modal dialog:
  - `role="dialog"`, `aria-modal="true"`, `aria-label="Navigation menu"`
  - focus moves to the close button
  - `Tab` and `Shift+Tab` wrap inside the drawer
  - `AppShell` sets `inert` on the background content so keyboard and pointer
    users cannot reach it
  - Escape, a backdrop click or a link click closes it
  - focus returns to the menu button after closing
- `StorageNotice` shows a banner for each non-ok status. Warnings for
  newer-version data, unavailable storage and save failures cannot be dismissed.
  The corrupted-data recovery notice can be dismissed.
- `prefers-reduced-motion` is respected globally in `index.css`: transitions and
  animations become near-instant.

**Concept:** `inert` removes a subtree from focus order and pointer events
without removing it visually. Combining it with a focus trap makes a custom
drawer behave like a native modal dialog.

### 9. Date helpers

`src/lib/dates.js` contains `getWeekRange(todayString)` and `getTodayString()`.
Dates are stored as `"YYYY-MM-DD"` strings in local time to avoid time-zone
bugs. `getWeekRange` returns `{ start, end }` for the Monday–Sunday week that
contains the given date; Sunday belongs to the week that began on the previous
Monday. The weekly goal and Progress chart in later phases will both use it.

### 10. Tests

- **Vitest (unit tests, `src/**/*.test.js`):** run in Node with no browser.
  `src/test/fakeStorage.js` provides an in-memory storage with switches to fail
  reads, all writes or specific keys, plus a fake event target. Tests cover:
  - schema valid/invalid data and link hierarchy rules
  - every storage situation and the load order (including migration before
    validation)
  - backup failure, newer-version protection and unavailable storage
  - theme mirror ordering and mirror-only failure
  - `findDanglingReferences`
  - theme resolution and `getWeekRange`
  - store saving, save-failure recovery, page-close save and newer-version
    protection
- **Playwright (browser tests, `e2e/*.spec.js`):** start or reuse the dev server
  and drive real Chromium:
  - all routes at 1440px and 390px, navigation and breadcrumbs
  - no horizontal overflow in Light and Dark
  - theme persistence, live System changes, arrow-key radio behaviour
  - pre-paint theme with application JavaScript blocked
  - mobile drawer focus trap, inert background, Escape, backdrop and link close
  - corrupted, unavailable and newer-version storage states, including
    byte-for-byte newer-version preservation
  - no console errors on any route
- **Capture script (`e2e/capture.mjs`):** writes every route at 1440px and 390px
  in Light and Dark into `captures/phase-0/`. The global `shoot.mjs` writes only
  the two-image review set into `screenshots/`.

**Concept:** Unit tests check pure logic quickly and deterministically. Browser
tests check real rendering, keyboard behaviour and localStorage in a real
browser. Both are needed.
