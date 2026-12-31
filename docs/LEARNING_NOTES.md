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

## Phase 1 — Learning Core

Phase 1 turns the learned data model into real pages: learning plans, skills,
topics, the three curated roadmaps, calculated progress and activity entries.
This section explains the new pieces and how they connect.

### 1. Data flow: component → store method → pure action

Every user action follows the same path:

1. A component calls a store method such as `store.getState().createPlan(values)`
   through the `useAppStore` hook.
2. The store method calls a **pure function** in `src/store/actions/` (for example
   `createPlan(data, input, now)` in `plans.js`). A pure function receives the
   current data, returns a **new** data object and never changes its inputs or
   touches the DOM/localStorage.
3. The store stores the new data object with `set({ data: nextData })`.
4. The Phase 0 subscription notices `data` changed and calls `adapter.save()`,
   so persistence, validation and backup keep working exactly as before.

The action files are grouped by entity: `plans.js`, `skills.js`, `topics.js` and
`activity.js`. `actionUtils.js` removes `undefined` keys from update objects so
an update never accidentally clears a field.

**Concept:** React state updates should be immutable — create new objects and
arrays instead of mutating old ones. That makes change detection (`state.data !==
previous.data`) simple and reliable.

### 2. `syncSkillCompletion` — one place for completion rules

Skill completion is subtle, so it lives in one pure function:
`src/lib/skillCompletion.js` exports `syncSkillCompletion(skill, topics, now, action)`.

- `now` is passed in by the calling action (for example the store method creates
  one ISO timestamp per call). The function never reads the clock itself, so a
  test can pass a fixed timestamp and assert the exact `completedAt` value.
- The return value is `{ skill, topics }` with new objects; inputs are untouched.
- **Case A — no topics (simple tracking):** the skill’s own checkbox toggles
  `completed` and sets or clears `completedAt`.
- **Case B — one or more topics (detailed tracking):** the skill is complete only
  when every topic is complete.
  - Completing the last incomplete topic completes the skill with `now`.
  - Un-completing any topic on a complete skill clears the skill’s `completedAt`.
  - Ticking an incomplete skill marks all topics complete; topics that were
    already complete keep their original `completedAt`.
  - Unticking a complete skill clears all topics and their `completedAt`.
  - Adding a topic to a complete skill makes the skill incomplete.
  - Deleting the last incomplete topic completes the skill with `now`.
- **Case C — deleting the last remaining topic:** the skill keeps its current
  `completed`/`completedAt` exactly; its own checkbox becomes authoritative again.

The optional fourth argument `action` (`'sync'` by default, `'toggle-skill'` for
`toggleSkillComplete`) exists because the same input can mean two different
things: “the user ticked the skill” must complete every topic, while “a topic was
added” must leave an incomplete skill incomplete. Passing the intent keeps all
completion rules inside this single function; actions never set `completed` or
`completedAt` themselves.

Every action that changes a skill or its topics calls this function:
`createTopic`, `deleteTopic`, `toggleTopicComplete` and `toggleSkillComplete`.

### 3. Selectors — progress is calculated, never stored

`src/lib/selectors.js` contains pure functions:

- `getSkillProgress(skill, topics)` returns `0` or `1` for a skill with no
  topics, otherwise completed topics ÷ total topics.
- `getPlanProgress(plan, skills, allTopics)` averages the progress of that
  plan’s skills and returns a whole percentage. With no skills it returns
  `null`, so the UI shows “No skills yet” instead of a misleading `0%`.

Because progress is calculated from saved data on every render, it can never
fall out of sync with checkboxes or topics.

**Concept:** derived state. If a value can be computed from existing state,
compute it during render instead of storing a second copy that could drift.

### 4. Validation with Zod

`src/storage/schema.js` now also exports input schemas used by both forms and
store actions:

- `planFieldsSchema` (all plan fields) and `planCreateInputSchema`
- `skillCreateInputSchema` and `skillEditableFieldsSchema`
- `topicInputSchema`

Rules: titles and categories must be non-empty after trimming, dates must be
valid `"YYYY-MM-DD"` strings, and a plan target date must be on or after its
start date. Two date strings are compared directly (`targetDate < startDate`);
because zero-padded ISO dates sort correctly as text, this avoids time-zone bugs
that `new Date(dateString)` can introduce near midnight.

`updatePlan` merges `{ ...currentPlan, ...changes }` and validates the **whole**
result before writing anything. Changing only `startDate` to a date after an
existing untouched `targetDate` is therefore rejected and the saved plan stays
unchanged. Forms use `src/lib/validation.js` (`validateForm`) to turn Zod errors
into `{ field: message }` maps for inline messages; the action validates again
as the source of truth.

### 5. Roadmaps and safe copying

`src/data/roadmaps.js` contains the three curated roadmaps (Frontend
Development, Backend Development, UI/UX Design) as static data. A small
`deepFreeze` helper recursively freezes the array, objects and nested arrays so
accidental changes throw. `getRoadmapById` looks one up.

`createPlanFromRoadmap(data, roadmap, now)` in `plans.js` copies the roadmap into
a user-owned plan:

- new plan ID and new IDs for every skill and topic
- every copied skill and topic starts `completed: false`, `completedAt: null`
- plan fields: `sourceRoadmapId: roadmap.id`, `startDate: getTodayString(new Date(now))`,
  `targetDate: null`, `status: 'active'`
- exactly one `plan-created` activity entry, written directly (not by looping
  over `createSkill`/`createTopic`)
- skills and topics are built as new objects, so editing the copy can never
  change the frozen roadmap. Unit tests edit the copy and compare the roadmap
  snapshot before and after.

### 6. Ordering, cascades and activity

- **Ordering:** a new skill or topic gets `max(existing sibling order) + 1`, or
  `0` when there are none. Deleting never renumbers siblings; gaps are fine.
  Pages sort by `order` while rendering — stored order values are not rewritten.
- **Cascades:** deleting a plan removes its skills and topics; deleting a skill
  removes its topics. Phase 1 has no tasks or resources yet, so no speculative
  cleanup code exists for them. Activity entries are always kept unchanged
  because their labels are plain text.
- **Development integrity check:** `assertNoDanglingReferences(data)` in
  `integrity.js` runs `findDanglingReferences` after each action and throws in
  development if a parent-child link were broken. It is not a load-time gate.
- **Activity logging:** only `plan-created`, `skill-completed` and
  `topic-completed` are logged, with plain-text labels such as
  `Completed topic: Flexbox and Grid`. Edits, status changes, un-completions and
  deletes do not add entries. Toggling a skill with topics logs newly completed
  topics and the skill completion; unticking logs nothing.

### 7. Shared components and accessibility

- `Button` / `ButtonLink` share `buttonStyles.js` (primary, secondary, ghost,
  danger, danger-ghost; sizes including compact controls and icon buttons).
- `Modal` renders through `createPortal` into `document.body`, sets `inert` on
  `#root` while open, traps Tab/Shift+Tab, closes on Escape or backdrop click,
  and restores focus to the element that opened it. An optional
  `initialFocusRef` lets forms focus their first input and ConfirmDialog focus
  Cancel.
- `ConfirmDialog` sits on `Modal` and shows a danger icon; every delete message
  from `deleteMessages.js` states what will be removed and what will be kept.
- Form controls (`TextInput`, `TextAreaInput`, `SelectInput`, `DateInput`) wrap
  `FormField`, which renders the label, required marker, hint and an error line
  with an icon and text (never colour alone). Inputs set `aria-invalid` and
  `aria-describedby`.
- `ProgressBar` shows a real percentage and switches to success colour at 100%;
  a `null` value shows a dashed placeholder and “No skills yet”.
- `StatusBadge` and `CategoryPill` pair colour with text (and an icon for plan
  status), so status is never communicated by colour only.
- `Toast` uses `useToast`: a small hook that shows a feedback message for four
  seconds and clears the timer when the page unmounts. Messages can also arrive
  through router `state` after navigating away from a deleted plan or added
  roadmap.
- `ThemeToggle` is a real top-bar control that sets the manual Light or Dark
  preference through the existing `setTheme` action. System remains the default
  until the user clicks it.

**Concept:** React portals let a dialog live outside the page’s DOM tree while
still being part of the same React component tree. Marking the background
`inert` plus trapping Tab makes a custom modal behave like a native dialog.

### 8. How the pages connect to the store

- **My Learning (`MyLearningPage.jsx`)** reads `plans`, `skills` and `topics`
  with separate `useAppStore(selector)` calls, filters them locally with a
  `useState` filter, and opens `PlanFormModal` or `ConfirmDialog` for actions.
  `PlanCard` uses a stretched title link so the whole card opens the plan while
  the Edit/Delete buttons remain separate, accessible buttons.
- **Explore Roadmaps (`RoadmapsPage.jsx`)** maps the frozen `ROADMAPS` to
  `RoadmapCard` and calls `createPlanFromRoadmap`; the toast confirms the copy
  without leaving the page.
- **Roadmap Preview (`RoadmapPreviewPage.jsx`)** uses `useParams` to read
  `roadmapId`. “Add to My Learning” creates the plan and calls `navigate` to its
  Learning Details page with a toast message in router state. An unknown ID shows
  an empty state instead of a blank page.
- **Learning Details (`LearningDetailsPage.jsx`)** reads `planId`, finds the plan
  and shows a clear “Plan not found” state if it is missing. It sorts skills and
  topics by `order`, keeps expanded skill IDs in local `useState`, and passes
  callbacks to `SkillCard`. Skill and topic forms use the same modal components,
  and every delete uses `ConfirmDialog` with the text from `deleteMessages.js`.
- **SkillCard** puts the expand chevron, checkbox and skill title on line 1 and
  groups the progress pill with Add Topic/Edit/Delete on line 2 on mobile
  (`flex-col lg:flex-row`), matching the responsive design. On desktop topic
  Edit/Delete icons appear on hover/focus-within; on touch screens they are
  always visible.

### 9. Tests added in Phase 1

- **Vitest:** `skillCompletion.test.js` (one test per transition row plus case C
  and determinism), `selectors.test.js`, `inputValidation.test.js`,
  `roadmaps.test.js`, actions tests for plans/skills/topics/activity, and a store
  integration test covering persistence, rejected updates and newer-version
  protection. Total: 155 unit tests across 15 files (Phase 0's 59 unchanged).
- **Playwright:** `learning-plans.spec.js`, `roadmaps.spec.js`,
  `learning-details.spec.js` and `phase1-layout.spec.js` cover plan create/edit/
  delete and persistence, inline validation, roadmap add and immutability, skill
  expansion and topic toggles, simple tracking, delete confirmation wording and
  case C preservation, manual plan completion, no console errors and no
  overflow at 1440px/390px in Light and Dark. Total: 70 browser tests including
  Phase 0's 50.

**Concept:** pure action functions and selectors are easy to test in Node
without a browser; Playwright then checks that the components, keyboard
behaviour and persistence work together in a real browser.

## Phase 2 — Tasks and Resources

Phase 2 adds task management on `/tasks`, resource management and recommended
resources in Learning Details, the Add Task entry point, delete cascades and
three new activity events. The Phase 0/1 architecture is unchanged: pure
actions in `src/store/actions/`, pure selectors in `src/lib/selectors.js`, Zod
validation in `src/storage/schema.js`, and persistence through the existing
adapter and store subscription.

### 1. Task and resource actions

- `src/store/actions/tasks.js`: `createTask(data, input, now)`,
  `updateTask(data, taskId, changes)`, `deleteTask(data, taskId)` and
  `toggleTaskComplete(data, taskId, now)`. Each returns a new data object;
  `createTask` sets `status: 'pending'`, `completedAt: null`, `projectId: null`
  and `createdAt: now`; `updateTask` only takes editable fields (title,
  description, dueDate, priority, planId, skillId, topicId), validates the
  whole merged task and preserves status, completedAt, createdAt and any
  existing `projectId`.
- `src/store/actions/resources.js`: `createResource`, `updateResource`,
  `deleteResource`, `toggleResourceComplete`. A resource belongs to the current
  plan, can link to a skill or topic, starts `status: 'saved'`, and has no
  `completedAt` field because the approved Resource entity has none.
- Both modules call `assertNoDanglingReferences` after every change, as Phase 1
  does, and are wired as methods on `createAppStore` in `useAppStore.js`.
- `deleteTask` and `deleteResource` remove only the item; `updateTask` and
  `updateResource` ignore attempts to change status/completion/project links
  from forms.

### 2. Validation and link ownership

`src/storage/schema.js` adds `taskInputSchema` and `resourceInputSchema`:
- Task: title required (trimmed); optional description; optional `YYYY-MM-DD`
  dueDate (blank → null); priority enum defaulting to medium; optional
  plan/skill/topic links with the existing hierarchy rules (`topicId` requires
  `skillId`, `skillId` requires `planId`). `projectId`, status, completedAt and
  createdAt are not accepted from task input.
- Resource: title required; type enum (`video`, `article`, `documentation`,
  `tutorial`, `note`); URL trimmed and required for non-notes (blank → null for
  notes); required planId (fixed to the current plan in the UI); optional
  skill/topic links.

`src/lib/linkValidation.js` adds `getLinkOwnershipErrors(data, links)` and
`assertLinkOwnership`. The schema checks the shape and hierarchy; this helper
checks that the referenced plan/skill/topic exist and that the skill belongs to
the plan and the topic belongs to the skill. Forms use the same schemas and
helper for inline errors, so the UI and actions cannot disagree.

### 3. Selectors and dates

- `isTaskOverdue(task, todayString)`: pending, has a dueDate, and `dueDate <
  todayString`. `getOverdueTasks` filters with it.
- `isTaskUpcoming(task, todayString)`: pending, has a dueDate, and `todayString
  <= dueDate <= addDays(todayString, 7)` (today through today + 7 days
  inclusive). Completed tasks are neither overdue nor upcoming.
- `addDays(dateString, days)` in `src/lib/dates.js` uses the local calendar `Date`
  constructor, handling month/year boundaries; dates remain `YYYY-MM-DD` strings.
- `filterTasks(tasks, { status, priority, planId })` supports status, priority and
  plan filters only (no project or weekly filter).
- `sortTasks(tasks, sortKey)` supports due date (soonest first, no due date last),
  priority (high → low) and created date (newest first).
- Deliberately no weekly learning task selector or weekly goal logic (Phase 4).

### 4. Activity logging (exact)

`src/store/actions/activity.js` adds `task-created`, `task-completed` and
`resource-completed` to `ACTIVITY_TYPES`. They fire only when:
- `createTask` succeeds (one entry, from `/tasks` or the Learning Details Add
  Task entry point), label `Created task: <title>`;
- `toggleTaskComplete` changes pending → completed, label
  `Completed task: <title>`;
- `toggleResourceComplete` changes saved → completed, label
  `Completed resource: <title>`.

Not logged: edits, deletions, un-completing, resource creation, cascades,
projects, weekly events. Phase 1 events are unchanged. Plain-text labels stay
meaningful after deletion, and entries about deleted items are kept unchanged.

### 5. Delete cascades (approved Phase 1 extension)

`TECHNICAL_PLAN.md` section 5 requires deleting a plan/skill/topic to keep tasks
(clearing links) and remove attached resources. Phase 1 could not do this because
tasks/resources did not exist then; the owner approved this narrowly scoped
extension:
- `deletePlan`: removes its resources (plan, skill or topic links) and clears
  `planId`, `skillId`, `topicId` on affected tasks; task fields are otherwise
  preserved.
- `deleteSkill`: removes resources linked to the skill or its topics; clears
  `skillId`/`topicId` on affected tasks, keeping `planId`.
- `deleteTopic`: removes resources linked to the topic; clears only `topicId`.
- Activity is never changed. `deleteMessages.js` keeps the exact Phase 1 text
  when no tasks/resources are affected and adds sentences for resources removed
  and tasks kept with links cleared when they are.

### 6. Recommended resources

`src/data/recommendedResources.js` is a frozen static list with `id`, `title`,
`description`, `type`, `url` and `category` (Frontend, Backend, Design).
`getRecommendedResourcesForPlan(plan)` matches `plan.category` and
`resource.category` after trimming and lowercasing; no match returns `[]`, shown
as an honest empty state. Recommended resources are read-only reference cards in
Learning Details with no Add to My Resources action and are not saved to user data.

### 7. My Tasks page and dialogs

- `TasksPage.jsx` reads tasks/plans/skills/topics from the store, keeps filter,
  sort and dialog state locally, and computes real summary counts (total,
  pending, overdue, upcoming).
- `TaskCard.jsx` shows a checkbox, title/description, status, priority, due-date
  status (Overdue/Upcoming/neutral with words and icons, not colour alone), link
  label, and view/edit/delete actions. `taskHelpers.js` derives labels.
- `TaskFormModal.jsx` is shared by `/tasks` and the Learning Details **Add Task**
  entry point: title, description, priority (default medium), optional due date,
  and optional plan → skill → topic selects; changing a parent clears children.
  It uses the same `Modal` and form components as Phase 1.
- `TaskDetailsModal.jsx` is a read-only details dialog with `Mark Complete` /
  `Mark Pending`, `Edit` and `Delete` actions. It keeps `Modal` mounted when no
  task is selected so closing still restores focus to the trigger.

### 8. Learning Details additions

- `PlanResourcesSection.jsx` lists the current plan's resources (sorted by
  createdAt) using `ResourceCard.jsx`; `ResourceFormModal.jsx` handles create/edit
  with the plan fixed to the current plan; delete uses `ConfirmDialog`; the
  saved/completed toggle calls `toggleResourceComplete`.
- `RecommendedResourcesSection.jsx` renders `RecommendedResources.jsx` read-only
  cards or the honest empty state.
- The Add Task button in the page header opens the shared `TaskFormModal` with
  `planId` pre-filled; skill and topic rows also have compact task buttons that
  pre-fill `skillId` / `topicId`. Only task creation is available there — no task
  list, filters or edit/delete management is duplicated.
- `SkillCard.jsx` adds the optional Add Task icon buttons and lays out the mobile
  action row so buttons do not wrap to an orphan line.

### 9. Tests and captures added in Phase 2

- **Vitest:** `tasks.test.js`, `resources.test.js`, `cascades.test.js`,
  `recommendedResources.test.js` and `phase2Store.test.js` cover validation,
  actions, selectors/boundaries, logging, cascades, messages, recommended matching
  and store persistence/newer-version protection. Total: 185 tests across 20
  files (Phase 0/1's 155 unchanged).
- **Playwright:** `tasks.spec.js`, `resources.spec.js`,
  `phase2-cascades.spec.js` and `phase2-helpers.mjs` cover task CRUD/dialogs/
  filters/overdue-upcoming, resource CRUD/validation/linking/completion,
  recommended cards/empty state, the Add Task entry point, cascade wording and
  layout/console checks at 1440/390 in Light and Dark. Total: 83 tests including
  Phase 0/1's 70.
- **Captures:** `npm run capture:phase2` writes `captures/phase-2/` (48 images);
  `npm run capture:review:phase2 -- A|B` writes the two-image review sets.
- **Gemini review:** two submissions per round — A `/tasks`, B Learning Details
  resources — same round number, max 3 rounds; both approved in round 3.

## Phase 3 — Projects (Basic)

Phase 3 adds basic project management on `/projects` and `/projects/:projectId`,
activates the existing optional `Task.projectId` relationship, calculates
project progress from assigned tasks, and adds project activity and deletion
rules. It uses the same architecture as Phase 0–2: pure actions, pure selectors,
Zod input validation, shared components and the existing store/adapter
persistence. Screenshots and milestones are intentionally excluded.

Phase 3 is OWNER APPROVED / COMPLETE (approved 2026-12-30).

### 1. Project actions (`src/store/actions/projects.js`)

- `createProject(data, input, now)` validates input with `projectInputSchema`,
  creates an id, normalizes technologies and links, sets `createdAt` and
  `updatedAt` to `now`, appends one `project-created` activity entry and returns
  a new data object.
- `updateProject(data, projectId, changes, now)` takes only editable fields
  (`title`, `description`, `startDate`, `targetDate`, `status`, `technologies`,
  `repoUrl`, `liveUrl`), validates the whole merged project before returning,
  preserves `id`/`createdAt`, and sets `updatedAt`. Status is always chosen by
  the user, never calculated from task progress.
- `deleteProject(data, projectId)` removes only the project and clears
  `projectId` only on tasks whose `projectId` matches the deleted project. It
  preserves each task's other fields and learning links, all other collections,
  and all activity history. Deleting a project logs no activity event.
- All three call `assertNoDanglingReferences` and are wired as methods on
  `createAppStore` in `src/store/useAppStore.js`.

### 2. Validation, defaults and technologies (`src/storage/schema.js`)

`projectInputSchema` is used for both create and merged-update validation:
- `title` is required after trimming; `description` defaults to `''`.
- `startDate` is a required valid `YYYY-MM-DD` date; the create form defaults it
  to today using `getTodayString()`.
- `targetDate` is optional and blank becomes `null`. When supplied, it must be
  on or after `startDate` by comparing calendar strings (never
  `new Date(dateString)`). This ordering rule lives only in `projectInputSchema`;
  the saved-data `projectSchema` is unchanged so previously saved data stays
  valid.
- `status` is one of `planned`, `in-progress`, `on-hold`, `completed` and
  defaults to `planned`.
- `technologies` accepts the form's comma-separated string (or an array from
  tests/actions). It is split on commas, trimmed, empty entries are removed, and
  duplicates are removed case-insensitively while keeping the capitalization of
  the first occurrence.
- `repoUrl` and `liveUrl` are optional free text: trimmed, blank/whitespace
  becomes `null`, and non-empty values are stored without URL-format validation.
  No screenshot field exists (D1).

`taskInputSchema` now accepts an optional nullable `projectId`. Since it is
independent of the plan → skill → topic hierarchy, a task may link to both a
learning plan and a project. `getLinkOwnershipErrors` in
`src/lib/linkValidation.js` checks that `projectId` exists in `data.projects`.

### 3. Calculated project progress (`src/lib/selectors.js`)

`getProjectProgress(project, tasks)` filters tasks with
`task.projectId === project.id`. If there are none it returns `null` so the UI
shows an honest "No tasks yet" state, never `0%`. Otherwise it returns
`Math.round(completed / total * 100)` using the same whole-percentage convention
as `getPlanProgress`. All assigned tasks count, including tasks also linked to a
plan/skill/topic. Progress is never stored.

### 4. Task-project activation (Interpretation A)

- `taskInputSchema`, `createTask`, `updateTask`, `TaskFormModal`, `TaskCard`,
  `TaskDetailsModal`, `taskHelpers` and `TasksPage` now support `projectId`.
  `TaskFormModal` is shared by `/tasks` and the Learning Details Add Task entry
  point, so both places offer an optional Project select (None + projects sorted
  by title). Changing an existing task's project is explicit; an unrelated update
  that does not mention `projectId` keeps the current link.
- Existing saved tasks with a valid `projectId` keep it through load, unrelated
  edits and reload; the only automatic clearing is deleting that project (or the
  user explicitly choosing None). This is covered by unit and Playwright tests.
- `TaskCard` and `TaskDetailsModal` show a compact `Project: <title>` badge
  (`TaskProjectBadge.jsx`) alongside the learning link. `/tasks` keeps only
  Status, Priority and Plan filters — no project filter.

### 5. Project activity logging (Interpretation B)

`ACTIVITY_TYPES` adds:
- `project-created` — logged once when `createProject` succeeds, label
  `Created project: <title>` (even if created directly as completed, creation is
  not a transition).
- `project-completed` — logged once only when `updateProject` changes status
  from a non-completed status to `completed`, label
  `Completed project: <title>`.

Not logged: reverting completed to another status, non-completed-to-non-completed
changes, ordinary edits, project deletion, or the `projectId` clearing in
`deleteProject`. Phase 1/2 events are unchanged.

### 6. Delete cascade and confirmation wording

`deleteProject` keeps tasks and activity, clears only the deleted project's
`projectId`, and leaves plan/skill/topic links intact. `src/features/projects/deleteMessages.js`
generates honest ConfirmDialog wording: with assigned tasks it says the tasks
keep their details and learning links with only the project link cleared and
activity history is preserved; with no tasks it uses a concise sentence.
Existing plan/skill/topic cascades already preserve `task.projectId`.

### 7. Pages and components

- `ProjectsPage.jsx` (`/projects`): page header with primary New Project,
  responsive grid (1 column phone, 2 from 768px, 3 from 1200px via
  `.projects-grid` in `index.css`), project cards or an honest empty state.
- `ProjectCard.jsx`: title link stretched over the card, status badge,
  description clamp, progress bar with `50% (2/4 tasks)`-style label or
  "No tasks yet", dates, technology pills, safe external Repo/Live links
  (`target="_blank" rel="noopener noreferrer"`) and Edit/Delete icon buttons.
- `ProjectFormModal.jsx`: shared create/edit `Modal` with title, description,
  start/target date, status, technologies, repository URL and live URL. Errors
  come from `projectInputSchema` via `validateForm`.
- `ProjectPage.jsx` (`/projects/:projectId`): back link, header with status and
  dates, Edit/Delete actions, summary card (progress with right-aligned ratio,
  technologies, links) and a read-only Assigned Tasks section. Task rows link to
  `/tasks`; there are no task controls or Add Task button on this page. An
  invalid id shows a clear not-found state with the compatible `h1` "Project".
- `ProjectStatusBadge.jsx` maps planned → neutral/Circle, in-progress →
  primary/Clock, on-hold → warning/PauseCircle, completed → success/CheckCircle2,
  so status is always text + icon as well as colour.
- `ProgressBar.jsx` gained optional `valueLabel` and `showValue` props for the
  project ratio layout; existing plan/skill usage is unchanged.

### 8. Tests and captures added in Phase 3

- **Vitest:** `projectValidation.test.js`, `projects.test.js`,
  `projectSelectors.test.js`, `deleteMessages.test.js` and
  `phase3Store.test.js` cover input rules (including input-only date ordering
  and technologies normalization), actions/activity/cascade, progress selector,
  messages, saved `Task.projectId` preservation and store persistence/newer
  version protection. Existing `tasks.test.js` and `cascades.test.js` were
  intentionally updated for the activated project link. Total: 218 tests across
  25 files (Phase 0–2's 185 still present and passing, with the documented task
  test update).
- **Playwright:** `projects.spec.js`, `task-projects.spec.js` and
  `phase3-helpers.mjs` cover My Projects CRUD/validation/defaults/persistence,
  Project page display/edit/delete/invalid state/read-only tasks, task project
  assignment from `/tasks` and Learning Details, saved `Task.projectId`
  preservation, project deletion keeping tasks/learning links/activity, and
  console/overflow checks at 1440/390 in Light and Dark. Total: 95 tests
  including Phase 0–2's 83.
- **Captures:** `npm run capture:phase3` writes 48 images to `captures/phase-3/`;
  `npm run capture:review:phase3 -- A|B` writes the two-image review sets for
  `/projects` and `/projects/:projectId`.
- **Gemini review:** two submissions per round (A `/projects`, B
  `/projects/:projectId`), same round number, max 3 rounds; both approved in
  round 2. Full details and deviations (including the declined Phase 0 shell
  mobile top-bar brand change) are in `PLAN.md` P3.8/P3.9.

## Phase 4 — Dashboard and Progress

Phase 4 turns the Dashboard (`/`) and Progress (`/progress`) placeholders into
real pages built only from stored data, adds the editable weekly learning goal
in Settings, installs Recharts for the Progress chart, and updates the
Achievements placeholder copy only. It keeps the Phase 0–3 architecture: pure
actions, selectors, Zod input validation, shared components, theme tokens and
the existing store/adapter persistence.

Phase 4 is OWNER APPROVED / COMPLETE (approved 2026-12-30). Phase 5 remains
blocked until explicitly approved and authorized by the owner.

### 1. Weekly goal action, validation and store (`settings.js`, `schema.js`)

- `weeklyGoalInputSchema` in `src/storage/schema.js` accepts the Settings form
  value (string or number), trims/parses it and validates a whole number from
  0 to 99. `settingsSchema.weeklyGoal.target` and `schemaVersion` are unchanged;
  existing saved data stays compatible.
- `src/store/actions/settings.js` has pure `updateWeeklyGoal(data, target)`: it
  validates the target, returns a new data object with only
  `settings.weeklyGoal.target` changed and every other setting/collection
  preserved, logs no activity entry and never mutates the input.
- `useAppStore.js` wires `setWeeklyGoal(target)`, calling the action and letting
  the existing subscription + `adapter.save()` + `pagehide` persistence save it.
- Target `0` is valid: the UI shows "No weekly target set" plus the real
  completed learning-task count, with no percentage, progress bar or goal-met
  claim (no division by zero).

### 2. Local completion dates and weekly selectors (`dates.js`, `selectors.js`)

- `getLocalDateStringFromTimestamp(timestamp)` converts a full ISO timestamp
  (such as `Task.completedAt`) to the local calendar `YYYY-MM-DD` date using the
  existing local formatter; it never slices UTC strings. This matters because
  a task completed near local midnight must count on the local day.
- `getWeekRange(todayString)` (Phase 0) still returns the Monday–Sunday local
  week. Weekly selectors use it:
  - `getWeeklyLearningTasks(tasks, todayString)` keeps tasks that are
    `completed`, have a non-null `completedAt`, have a local completion date
    from the week's Monday through `todayString` **inclusive**, and are not
    project-only (`projectId` set and `planId` null). Tasks linked to a
    plan/skill/topic or with no project link count; skill/topic completions do
    not count. A future-dated completed task inside the same calendar week
    (after `todayString`) is excluded.
  - `getWeeklyGoalProgress(tasks, settings, todayString)` returns `{ count,
    target }` using the eligible weekly learning tasks and
    `settings.weeklyGoal.target`.
  - `getWeeklyActivity(tasks, todayString)` returns seven Monday–Sunday entries
    `{ date, dayLabel, count }`. Future days after today are always zero; since
    future-dated completed tasks are excluded from the eligible set, the chart
    total always equals `getWeeklyLearningTasks(...).length` and the weekly goal
    count. It is not a rolling seven-day window.

### 3. Dashboard (`/`)

- `DashboardPage.jsx` reads plans, skills, topics, tasks, projects, activity and
  settings from the store and renders sections in the approved order:
  - Page header with `h1` "Dashboard", welcome message ("Welcome back, <name>"
    when `settings.profile.name` is non-empty, otherwise "Welcome to SkillTrack")
    and quick actions New Plan / New Task / New Project. No profile editing UI.
  - Four `OverviewCards`: Active learning plans, Pending tasks, Overdue tasks
    (with explicit "Needs attention" text/icon when > 0, never colour alone) and
    Active projects (`status !== 'completed'`).
  - `ActivePlansSection`: up to 4 active plans sorted `updatedAt`/`createdAt`
    descending, with category, calculated `getPlanProgress` (null -> "No skills
    yet") and link to `/learning/:planId`.
  - `UpcomingTasksSection`: up to 5 pending tasks from existing
    `getUpcomingTasks` (today..today+7 inclusive), sorted due-date ascending;
    overdue tasks are not duplicated here. Rows open the full shared
    `TaskDetailsModal` (Mark Complete/Pending, Edit via `TaskFormModal`, Delete
    via `ConfirmDialog`), making Dashboard a full hub unlike Project page's
    read-only list.
  - `ProjectOverviewSection`: up to 4 non-completed projects sorted
    `updatedAt`/`createdAt` descending with status, `getProjectProgress` (null
    -> "No tasks yet") and link to `/projects/:projectId`.
  - `WeeklyGoalSummary` (shared with Progress) inside the Dashboard goal card,
    with count/target, capped ProgressBar, "Goal met" badge when
    count >= target > 0, target-0 state and link to Settings.
  - `RecentActivitySection`: latest 5 `data.activity` entries newest first by
    timestamp with plain labels and readable local timestamps; no new activity
    types.
- Quick actions open the existing `PlanFormModal`, `TaskFormModal` and
  `ProjectFormModal`; submissions call the existing store create methods and
  show toast feedback. Dashboard uses no Recharts charts.

### 4. Progress (`/progress`) and Recharts

- `ProgressPage.jsx` shows real summary cards: completed plans (`status ===
  'completed'`), active plans (`status === 'active'`), completed skills
  (`skill.completed`), and completed tasks (`status === 'completed'`, lifetime/
  all tasks including project-only tasks — deliberately different from the
  weekly learning-tasks-only goal/chart). A goal indicator card reuses
  `WeeklyGoalSummary`.
- `WeeklyActivityChart.jsx` is the only Recharts usage (`recharts` 3.11.3):
  a Monday–Sunday bar chart from `getWeeklyActivity`, using local completion
  dates Monday through today inclusive, future days zero, and total equal to
  weekly goal count. The chart is wrapped in a semantic `figure` with heading,
  summary text and an accessible screen-reader data table, so values are never
  hover-only. Tooltips are supplementary; colours come from existing
  `tokens.css` variables (no raw colours), layout uses `ResponsiveContainer`
  with 240px/280px heights and no overflow; animation is disabled to respect
  reduced motion. If there are no completed weekly learning tasks, an honest
  empty-state box replaces the chart.
- `PlanProgressList` and `ProjectProgressList` list all plans/projects using
  existing `ProgressBar` with `getPlanProgress`/`getProjectProgress` (null ->
  "No skills yet"/"No tasks yet"). They are not Recharts and have honest empty
  states. No achievements, streaks, goal history or advanced analytics exist.

### 5. Settings weekly goal and Achievements copy

- `WeeklyGoalSection.jsx` sits between Theme and the Profile placeholder on
  `/settings`. It shows a labelled numeric input for
  `settings.weeklyGoal.target`, helper text explaining Monday–Sunday, up to
  today, future-dated/project-only exclusion and 0 meaning no target, inline
  validation for 0–99, and an explicit "Save goal" button with success toast.
  Saving updates Dashboard and Progress immediately via the store and persists
  after reload; goal changes log no activity.
- `AchievementsPage.jsx` keeps its placeholder title/icon/behavior but removes
  the "weekly goals" wording from its description (P4-D13); no achievements
  functionality was added.

### 6. Tests and captures added in Phase 4

- **Vitest:** `weeklySelectors.test.js`, `settings.test.js`,
  `phase4Store.test.js`, `dashboardHelpers.test.js` and two new date-helper
  tests cover the weekly rule (including future-dated exclusion and target 0),
  goal action/validation/store persistence/newer-version protection, local
  timestamp conversion and Dashboard derivation helpers. Total: 240 tests
  across 29 files (Phase 0–3's 218 unchanged and passing).
- **Playwright:** `dashboard.spec.js`, `progress.spec.js`,
  `settings-weekly-goal.spec.js`, `phase4-layout.spec.js`,
  `phase4-helpers.mjs` cover empty/populated Dashboard, full TaskDetailsModal
  interactions, quick actions, welcome profile name, Progress metrics/chart/
  accessible table/future-dated exclusion, Settings goal validation/save/
  persistence/target 0, Achievements copy, and overflow/console checks at
  1440/390 in Light and Dark. Total: 108 tests including Phase 0–3's 95.
- **Captures:** `npm run capture:phase4` writes 48 images to `captures/phase-4/`;
  `npm run capture:review:phase4 -- A|B` writes the two-image review sets for
  `/` Dashboard and `/progress` Progress.
- **Gemini review:** two submissions in round 1 (A `/`, B `/progress`), same
  round number, max 3 rounds; both approved in round 1. Full details, actual
  setup steps and deviations are in `PLAN.md` P4.8/P4.9.

## Phase 5 — Hardening (OWNER APPROVED / COMPLETE; approved 2026-12-31)

Phase 5 hardens the existing Priority 1 MVP rather than adding features. Phase 5 is OWNER APPROVED / COMPLETE (approved 2026-12-31). Priority 1 is officially STABLE as authorized by the approved project roadmap. Its audit (recorded in `PLAN.md` P5.2) found dark-theme contrast failures, small mobile touch targets, duplicate accessible names, a missing skip-to-main path and a toast live region that mounted only with the message. Owner-approved fixes are implemented:

- **Dark-theme contrast tokens:** in `src/styles/tokens.css` the dark block uses `--primary: #818CF8`, `--primary-hover: #A5B4FC`, `--primary-fg: #0B0F19` and `--danger: #F87171`; light tokens are unchanged. Contrast was measured (for example dark primary/surface 5.95:1, primary/primary-subtle 5.36:1, primary-fg/primary 6.42:1, danger/danger-subtle 5.84:1), meeting WCAG AA for normal text while keeping the existing role-token system.
- **Skip to main content:** `AppShell.jsx` renders a visually hidden-until-focused skip link as the first focusable element; activating it moves focus to `<main id="main-content" tabIndex={-1}>`. This lets keyboard users bypass the sidebar while making no visual change until needed.
- **Mobile touch targets and accessible names:** small Back links, task title buttons, project card Repo/Live links, progress list links and recommended Open Resource links get mobile minimum heights; duplicate "View all" links, roadmap Preview/Add buttons and the invalid-project Back link have distinct `aria-label` names while visible text stays unchanged.
- **Toast live region:** `Toast.jsx` keeps one `role="status" aria-live="polite"` container mounted and only renders the visible toast inside it, so screen readers announce messages/feedback reliably.
- **Tests and captures:** `e2e/phase5-hardening.spec.js` covers skip-link focus, mobile targets, distinct names, dark token values, live region, invalid/empty routes and the weekly-boundary regression. Phase 5 full captures live in `captures/phase-5/`; Phase 5 review uses owner-approved pages `/learning/:planId` (A) and `/progress` (B) with `npm run capture:review:phase5 -- A|B`. Gemini design is skipped (P5-D8); Gemini review is kept (P5-D9). Submission B `/progress` round 1 was APPROVED. Submission A `/learning/:planId` round 1 was CHANGES_REQUESTED because the review used Phase 4 `DESIGN.md` (Dashboard/Progress/Settings only) instead of the applicable Learning Details requirements; the owner resolved this review-reference mismatch with Option 3 by adding `docs/planning/PHASE_5_REVIEW_CONTEXT.md`. Submission A round 2 was APPROVED. Overall Phase 5 review is APPROVED; details are in `PLAN.md` P5.3. Phase 5 is OWNER APPROVED / COMPLETE (approved 2026-12-31) and Priority 1 is officially STABLE. No Priority 2 or Priority 3 feature has been started.
