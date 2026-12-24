# SkillTrack --- Technical Plan

**Status:** Draft for owner review. The technology stack, architecture,
data model, storage adapter, roadmap approach and six phases were
approved by the project owner on 2026-12-19. This document records them
in full. Nothing here is implemented yet.

**Revision 2 (2026-12-19)** incorporates the owner's six corrections:
storage load and migration order (section 7), task `topicId` (section
5), precise deletion rules (section 5), weekly goal calculation
(sections 5, 6 and 15), distinct storage failure cases (sections 7 and
13), and protection of existing project files (section 14, Phase 0).

**Revision 3 (2026-12-19)** adds two further corrections: the Progress
chart now uses the same current Monday to Sunday week as the weekly goal
(section 6), and data saved by a newer schema version is never
overwritten, because saving is paused for the whole session (section 7).

**Revision 4 (2026-12-19)** adds: unavailable storage pauses saving for
the whole session, and the storage object is obtained lazily so a
throwing `window.localStorage` is handled (section 7); the theme mirror
is written only by the adapter, and only after the main data was saved
successfully (sections 7 and 10); skill completion fields are stored and
kept consistent with topics by one function (section 6);
`findDanglingReferences` also detects mismatched parent-child
relationships (section 5); an existing README is preserved and added to
(section 14 and Phase 0 instructions); and the mobile drawer is a modal
dialog with focus trapping (sections 13 and 15).

**Revision 5 (2026-12-20)** records the owner's actual global Claude +
Gemini workflow, which is unchanged. It clarifies the roles of
`PLAN.md`, `DESIGN.md`, `REVIEW.md`, `captures/` and `screenshots/`, and
the limited scope of Gemini's two-image review.

**Revision 6 (2026-12-22)** makes the final consistency corrections
agreed during document review: `UNPARSEABLE` is explicitly distinguished
from `UNAVAILABLE` and `ERROR` because the review script may produce a
`REVIEW.md` for an unparseable result; stale review files must never be
mistaken for the latest attempt; the phase instructions must use the
same distinction; and the minimal weekly goal is explicitly MVP scope
while streaks, goal history and richer goal features remain Priority 2.
No technology, architecture, data-model or product-scope change is
introduced.

**Read together with:** `PRODUCT.md`, `FEATURES.md`, `DESIGN_BRIEF.md`,
the project `CLAUDE.md`, and the owner's global `CLAUDE.md` and
`WORKFLOW.md` (see section 16).

If this plan conflicts with the global `CLAUDE.md` or `WORKFLOW.md` in a
way section 16 does not already settle, stop and ask the owner. Do not
choose silently.

------------------------------------------------------------------------

## 1. Purpose

This plan turns the product documents into a concrete technical approach
for the frontend-only MVP: the stack, folder structure, data model,
storage, theming, testing and the order of work.

It has two goals beyond "make it work":

1.  The code must be easy for the owner to read, understand and learn
    from.
2.  A future backend must be able to replace localStorage without a
    rewrite.

------------------------------------------------------------------------

## 2. Approved Technology Stack

  -----------------------------------------------------------------------
  Area                    Choice                  Role in SkillTrack
  ----------------------- ----------------------- -----------------------
  Build tool              Vite                    Dev server and
                                                  production build

  UI library              React                   Components and
                                                  rendering

  Language                JavaScript (ES6+)       All application code.
                                                  **No TypeScript.**

  Routing                 React Router            Page navigation between
                                                  modules

  State management        Zustand                 One central store for
                                                  application data

  Persistence             Custom storage adapter  Saving, loading,
                          over localStorage       validating and
                                                  migrating data (see
                                                  section 7)

  Styling                 Tailwind CSS with       Layout and styling;
                          CSS-variable theme      Light, Dark and System
                          tokens                  themes

  Validation              Zod                     Form validation and
                                                  validation of stored
                                                  data

  Charts                  Recharts                Progress page only
                                                  (Phase 4)

  Icons                   lucide-react            All icons

  Unit tests              Vitest                  Pure logic: storage,
                                                  schema, selectors,
                                                  theme resolution

  Browser tests and       Playwright              Navigation, theme,
  captures                                        responsiveness, full
                                                  captures for review
  -----------------------------------------------------------------------

**Rules**

-   Use the current stable version of each tool when Phase 0 starts.
    Record the installed versions in `README.md`.
-   Do not add any dependency that is not on this list without the
    owner's explicit approval. Tools that ship in the official Vite
    React template (for example ESLint) are allowed.
-   Do not introduce a backend, database, real authentication or paid
    external service (see `PRODUCT.md` section 10).

------------------------------------------------------------------------

## 3. Code Principles (Understandable and Maintainable)

The owner will learn from this code. Optimise for readability over
cleverness.

1.  **Small files.** Aim for under about 200 lines. Split by
    responsibility when a file grows beyond that.
2.  **One clear job per file.** A component renders. A selector
    calculates. The storage adapter saves. Do not mix these.
3.  **Plain over clever.** Prefer simple functions and straightforward
    JSX. Avoid heavy abstractions, deeply generic components and
    unnecessary custom hooks. Create a custom hook only when it is used
    in two or more places.
4.  **Name things for what they mean.** `getPlanProgress` is better than
    `calc`. Use full words.
5.  **Comment the why, not the what.** Every file starts with a short
    comment saying what it is for. Add comments where the reason behind
    a decision is not obvious (for example, why dates are stored as
    `YYYY-MM-DD` strings).
6.  **Named exports** for components and functions, one main component
    per file.
7.  **No dead code and no unused placeholders** that look functional but
    do nothing.
8.  **Consistent patterns.** Every feature folder is organised the same
    way, so learning one teaches the rest.
9.  **Learning notes.** At the end of every phase, add a short section
    to `docs/LEARNING_NOTES.md` explaining what was built, how the
    pieces connect, and which React, Zustand, Zod or Tailwind concepts
    it demonstrates. Write it for a learner, not an expert.
10. **Document data shape in one place.** Zod schemas in
    `src/storage/schema.js` are the single source of truth. Entities are
    also described with JSDoc `@typedef` comments so editors can show
    hints.

------------------------------------------------------------------------

## 4. Project Structure

``` text
skilltrack/
  PRODUCT.md
  FEATURES.md
  DESIGN_BRIEF.md
  TECHNICAL_PLAN.md
  CLAUDE.md
  PLAN.md
  DESIGN.md
  REVIEW.md
  README.md
  docs/
    LEARNING_NOTES.md
  captures/                 full Playwright captures, one folder per phase
    phase-0/
    phase-1/
    ...
  screenshots/              two-image Gemini review set
  e2e/                      Playwright tests and capture script
  public/
  index.html                includes the pre-paint theme script
  src/
    main.jsx                entry point
    app/
      App.jsx               providers and router
      routes.jsx            route definitions
      layout/               AppShell, Sidebar, TopBar, MobileNav
    components/             shared UI (Button, Modal, ProgressBar, EmptyState, ...)
    features/
      dashboard/
      learning/             plans and learning details
      roadmaps/
      tasks/
      projects/
      resources/
      progress/
      achievements/
      settings/
      Each feature folder: components/, a page file, and feature-only helpers
    data/
      roadmaps.js           curated read-only roadmap templates
      recommendedResources.js
    storage/
      schema.js             Zod schemas (source of truth for data shape)
      defaults.js           the empty initial data
      migrations.js         version upgrades
      integrity.js          checks for broken references between items
      adapter.js            load / save / backup logic
    store/
      useAppStore.js        Zustand store
      actions/              data-changing actions grouped by entity
    lib/
      selectors.js          derived data (progress, overdue, counts)
      dates.js              date helpers
      ids.js                ID generation
      theme.js              theme resolution logic
    styles/
      tokens.css            theme tokens (Light and Dark)
      index.css             Tailwind entry and base styles
```

Test files for unit tests sit next to the code they test, named
`*.test.js`.

------------------------------------------------------------------------

## 5. Data Model

### Conventions

-   **IDs:** strings created with `crypto.randomUUID()` through
    `lib/ids.js`.
-   **Date-only fields** (start date, target date, due date):
    `"YYYY-MM-DD"` strings in the user's local calendar. This avoids
    time-zone bugs when deciding if a task is overdue.
-   **Timestamps** (`createdAt`, `updatedAt`, `completedAt`): full ISO
    strings.
-   **Order:** child items carry a numeric `order` so users can keep a
    sensible sequence.
-   **Flat storage, linked by ID.** Collections are arrays at the top
    level. Children point to parents with an ID (`planId`, `skillId`,
    and so on). This keeps updates simple and mirrors how a future
    database would work.
-   Optional links are `null` when not set.
-   **Link hierarchy:** Tasks and Resources may link to a plan, skill
    and topic. The links must be consistent: a `topicId` requires a
    `skillId`, a `skillId` requires a `planId`, and the skill must
    belong to that plan and the topic to that skill. The Zod schema
    enforces the first two rules. Actions keep the rest true.

### Entities

**Plan:** `id`, `title`, `description`, `category`, `startDate`,
`targetDate` (nullable), `status` (`active` \| `completed`),
`sourceRoadmapId` (nullable), `createdAt`, `updatedAt`.

**Skill:** `id`, `planId`, `title`, `description`, `order`, `completed`,
`completedAt` (nullable), `targetDate` (nullable).

**Topic:** `id`, `skillId`, `title`, `order`, `completed`, `completedAt`
(nullable).

**Task:** `id`, `title`, `description`, `dueDate` (nullable), `priority`
(`low` \| `medium` \| `high`), `status` (`pending` \| `completed`),
`completedAt` (nullable), `planId` (nullable), `skillId` (nullable),
`topicId` (nullable), `projectId` (nullable), `createdAt`.

**Resource:** `id`, `title`, `type` (`video` \| `article` \|
`documentation` \| `tutorial` \| `note`), `url` (nullable, required
except for notes), `description`, `planId` (nullable), `skillId`
(nullable), `topicId` (nullable), `status` (`saved` \| `completed`),
`createdAt`.

**Project:** `id`, `title`, `description`, `startDate`, `targetDate`
(nullable), `status` (`planned` \| `in-progress` \| `on-hold` \|
`completed`), `technologies` (array of strings), `repoUrl` (nullable),
`liveUrl` (nullable), `createdAt`, `updatedAt`.

**Activity:** `id`, `type` (for example `skill-completed`,
`task-completed`, `plan-created`), `entityType`, `entityId`, `label`,
`timestamp`. Appended when important actions happen. This makes Recent
activity and Weekly learning activity show real data, not invented
numbers.

**Settings:** `theme` (`system` \| `light` \| `dark`, default `system`),
`profile` (`name`), `weeklyGoal` (`target`, number of completed learning
tasks per week), `reminders` (`enabled`), `learningPreferences`
(reserved).

### Whole saved object

``` json
{
  "schemaVersion": 1,
  "data": {
    "plans": [],
    "skills": [],
    "topics": [],
    "tasks": [],
    "resources": [],
    "projects": [],
    "activity": [],
    "settings": {}
  }
}
```

### Delete behaviour

Deleting something must never leave a reference to an item that no
longer exists.

  -----------------------------------------------------------------------
  Deleted item            Also removed            Tasks
  ----------------------- ----------------------- -----------------------
  Learning plan           Its skills, topics and  Kept. Their `planId`,
                          resources               `skillId` and `topicId`
                                                  are cleared.

  Skill                   Its topics and          Kept. Their `skillId`
                          resources               and `topicId` are
                                                  cleared. Their `planId`
                                                  is preserved.

  Topic                   Its resources           Kept. Their `topicId`
                                                  is cleared. Their
                                                  `skillId` and `planId`
                                                  are preserved.

  Project                 Nothing                 Kept. Their `projectId`
                                                  is cleared.
  -----------------------------------------------------------------------

Rules that apply to every delete:

-   Resources attached to a deleted plan, skill or topic are removed
    with it (including resources attached to topics of a deleted skill
    or plan).
-   The activity log keeps its entries. Its labels are plain text and do
    not depend on the deleted item existing.
-   Every delete asks for confirmation and states what will be removed
    and what will be kept.
-   `findDanglingReferences(data)` in `storage/integrity.js` checks two
    kinds of problem. **Missing references:** a topic whose skill does
    not exist, a skill whose plan does not exist, or a task, resource or
    project link (`planId`, `skillId`, `topicId`, `projectId`) that
    points at something that does not exist. **Mismatched
    relationships:** a task or resource whose `skillId` belongs to a
    different plan than its `planId`, or whose `topicId` belongs to a
    different skill than its `skillId`. It returns problems marked
    `missing` or `mismatch`.
-   Use this helper in unit tests for every delete action and every
    action that changes links, and as a development-mode assertion after
    each action. It is not a load-time gate, so a minor relationship
    problem never causes saved data to be treated as corrupted.

------------------------------------------------------------------------

## 6. Derived Data (Selectors)

Two kinds of values exist, and the difference matters:

-   **Calculated, never stored:** aggregate progress percentages,
    overdue and upcoming status, and weekly counts. Calculate them in
    `lib/selectors.js` from saved data so they cannot drift out of sync.
-   **Stored, set by actions:** explicit completion fields
    (`Skill.completed`, `Skill.completedAt`, `Topic.completed`,
    `Topic.completedAt`, `Task.status`, `Task.completedAt`,
    `Resource.status`) and explicit workflow statuses (`Plan.status`,
    `Project.status`). Plan and project statuses are chosen by the user,
    not calculated.

Because a skill's stored completion also depends on its topics, one
function keeps the two consistent. All selectors are pure functions and
are unit tested.

-   **Skill progress:** a skill with no topics is `0` or `1` based on
    its own checkbox. A skill with topics is completed topics divided by
    total topics.
-   **Skill completion:** `syncSkillCompletion` is used by every action
    that changes a skill or its topics.
    -   A skill without topics is completed by its own checkbox, which
        sets `completed` and `completedAt`.
    -   A skill with topics is complete only when all its topics are
        complete.
    -   Completing the last incomplete topic sets the skill's
        `completed` to true and its `completedAt` to now.
    -   Uncompleting any topic of a complete skill sets the skill's
        `completed` to false and clears its `completedAt`.
    -   Ticking a skill that has topics marks all its topics complete.
        Unticking it marks them all incomplete and clears their
        `completedAt`. Items already complete keep their original
        `completedAt`.
    -   Adding a topic to a complete skill makes the skill incomplete.
        Deleting a topic recalculates the skill: deleting the last
        incomplete topic completes it. If every topic is deleted, the
        skill keeps its current state and its own checkbox controls it
        again.
-   **Plan progress:** the average of its skills' progress, as a
    percentage. A plan with no skills shows no percentage (an empty
    state, not `0%`).
-   **Project progress:** completed tasks divided by total tasks
    assigned to the project. A project with no tasks shows no
    percentage.
-   **Overdue task:** `status` is `pending` and `dueDate` is before
    today's local date.
-   **Upcoming task:** pending with a due date within the next 7 days.
-   **Weekly learning task:** a task counts toward the weekly goal when
    its `status` is `completed`, its `completedAt` falls within the
    current week, and it is not project-only. A task is project-only
    when it has a `projectId` and no `planId`. Tasks linked to a plan,
    skill or topic count, as do tasks with no project link.
-   **The week:** Monday to Sunday in the user's local time.
    `getWeekRange(todayString)` in `lib/dates.js` returns the first and
    last date of the current week, and every weekly calculation uses it.
-   **Weekly goal progress:** the number of weekly learning tasks
    compared with `settings.weeklyGoal.target`.
-   **No double counting:** completing skills and topics does not add to
    the weekly goal. The goal counts tasks only. Skill and topic
    completions still appear in Recent activity and plan progress.
-   **Weekly activity (Progress page):** completed weekly learning tasks
    on each day of the current Monday--Sunday week, with future days
    shown as zero. It uses exactly the same task rule and week as the
    weekly goal, so the chart total always equals the goal's count. It
    is not a rolling seven-day window.

------------------------------------------------------------------------

## 7. Storage Layer

All reads and writes go through `storage/adapter.js`. No other file may
write to `localStorage`. The only other storage access is the pre-paint
theme script, which only reads (section 10).

### Design

-   `createStorageAdapter(getStorage)` receives a function that returns
    the storage object. The app passes `() => window.localStorage`;
    tests pass `() => fakeStorage`. The function is called inside the
    adapter's error handling because simply reading
    `window.localStorage` can throw before a storage object exists.
-   Data is saved under one key: `skilltrack:v1`.
-   **Load order:**
    1.  Read saved text and parse JSON.
    2.  Validate only the envelope: `schemaVersion` is a whole number of
        at least 1, and `data` is an object. Do not validate inner data
        against the current schema yet.
    3.  Run migrations from the saved schema version to the current
        version.
    4.  Validate migrated data against the current Zod schema.
    5.  Return validated data.
-   **Migrations:** `migrations.js` holds functions that upgrade schema
    version N to N+1. Version 1 has none yet, but the mechanism exists.
    A migration that throws counts as corrupted data. A schema version
    newer than the app understands is a separate case and is never
    modified.

### Five distinct storage situations

  ------------------------------------------------------------------------------
  Situation         Detection         Behaviour                `storageStatus`
  ----------------- ----------------- ------------------------ -----------------
  First launch      Storage is        Start with defaults.     `ok`
                    readable and has  Silent.                  
                    no saved data                              

  Corrupted data    Readable storage, Copy raw text to         `recovered` or
                    but invalid JSON, `skilltrack:v1:backup`   `save-failed` if
                    invalid envelope, first, then start with   backup failed
                    migration failure defaults and show a      
                    or post-migration recovery notice. If      
                    schema validation backup fails, do not     
                    failure           overwrite original data; 
                                      run in memory and pause  
                                      saving for the session.  

  Newer-version     Valid envelope,   Leave saved data         `newer-version`
  data              but               untouched. Start with    
                    `schemaVersion`   defaults in memory. Do   
                    is higher than    not create a backup.     
                    this app supports Pause all saving for the 
                                      session and show a       
                                      persistent warning that  
                                      changes will not be      
                                      saved.                   

  Storage           Obtaining the     Run in memory. Do not    `unavailable`
  unavailable       storage object or treat it as corruption   
                    reading from it   and do not attempt a     
                    throws            backup. Pause all saving 
                                      for the session, even if 
                                      writes might work. Show  
                                      a persistent warning.    

  Save failure      Storage was       Preserve in-memory       `save-failed`
                    readable at load, state, show a persistent 
                    but a later write warning and retry on the 
                    throws            next change. Clear the   
                                      warning after a later    
                                      successful save.         
  ------------------------------------------------------------------------------

-   `load()` returns data and status. `save()` returns whether it
    succeeded so the store can update `storageStatus`.
-   Saving is paused inside the adapter, not only in the store. After a
    newer-version load, unavailable load or failed backup, `save()`
    never writes for the rest of the session and returns `false`.
    Nothing in the app can lift the pause. `unavailable` remains
    distinct from `save-failed`: unavailable means reading failed and
    saving never resumes that session; save-failed means reading worked
    but a later write failed, so later changes retry. Reloading starts a
    new session and checks storage again.
-   **Save:** validate in development, then write main data under
    `skilltrack:v1`.
-   **Theme mirror:** the main data is the source of truth for the theme
    preference. `skilltrack:theme` exists only for the pre-paint script.
    -   The mirror is written only after the main data is saved
        successfully, using the theme from the data just saved.
    -   Neither key is written while saving is paused.
    -   If the main save fails, the mirror is not updated.
    -   Every successful save rewrites the mirror from the saved data.
    -   In unavailable, newer-version and failed-backup sessions, theme
        changes remain in memory only and are lost on reload.
    -   If only the mirror write fails, storage status does not change;
        the possible effect is a brief flash of the previous theme on
        next load.
-   If a backup already exists, it is replaced. Only the most recent
    unreadable data is kept.
-   **Future backend:** replace localStorage by writing a second adapter
    with the same `load` and `save` functions. Components and the store
    do not change.

------------------------------------------------------------------------

## 8. State Management

-   One Zustand store (`store/useAppStore.js`) holds all application
    data plus a small amount of UI state (for example whether the mobile
    drawer is open). UI state is not saved.
-   Data-changing functions (actions) live in `store/actions/`, grouped
    by entity. Components call actions and never edit store data
    directly.
-   The store's starting data comes from `adapter.load()`. A
    subscription saves the data part of the store through
    `adapter.save()` whenever it changes, and once more when the page is
    closing.
-   The store is created by `createAppStore(adapter)` so tests can
    supply an adapter over fake storage. The app creates one instance
    with the real localStorage adapter.
-   Use this explicit adapter/subscription approach instead of Zustand's
    built-in `persist` middleware so validation, backup and migration
    behaviour stays visible and understandable.

------------------------------------------------------------------------

## 9. Roadmaps

-   Recommended roadmaps are static, read-only data in
    `src/data/roadmaps.js`. Initial set: Frontend Development, Backend
    Development and UI/UX Design. Each has an id, title, description,
    category, difficulty, estimated duration and ordered skills with
    topics.
-   Adding a roadmap calls `createPlanFromRoadmap(roadmap)`, which
    creates a new plan, skills and topics with new IDs and a deep copy
    of the content. The plan stores `sourceRoadmapId` only as a
    reference.
-   Editing a created plan must never change the original roadmap. A
    unit test confirms this.
-   Roadmap data is frozen in development so accidental changes throw an
    error.

------------------------------------------------------------------------

## 10. Theme System

-   Three preferences: Light, Dark and System. System is the default.
-   The page's `<html>` element gets `data-theme="light"` or
    `data-theme="dark"` (the resolved theme) and the matching
    `color-scheme`.
-   `lib/theme.js` contains a pure function
    `resolveTheme(preference, systemPrefersDark)` that is unit tested.
-   **No flash of wrong theme:** a small inline script in `index.html`
    runs before the page paints. It reads the theme mirror, resolves it
    and sets `data-theme`. It only reads and wraps all storage access,
    including obtaining `window.localStorage`, in `try/catch`. If
    anything fails it falls back to System.
-   The pre-paint script cannot load app code, so it reads
    `skilltrack:theme`. This is only a mirror. The theme in
    `skilltrack:v1` is the source of truth, and only the storage adapter
    writes the mirror under section 7's rules.
-   While System is selected, the app listens for device colour-scheme
    changes and updates live. Choosing Light or Dark manually overrides
    the device.

------------------------------------------------------------------------

## 11. Routing

  -----------------------------------------------------------------------
  Path                                Page
  ----------------------------------- -----------------------------------
  `/`                                 Dashboard

  `/learning`                         My Learning

  `/learning/:planId`                 Learning Details

  `/roadmaps`                         Explore Roadmaps

  `/roadmaps/:roadmapId`              Roadmap preview

  `/tasks`                            My Tasks (task details open in a
                                      dialog)

  `/projects`                         My Projects

  `/projects/:projectId`              Project page

  `/progress`                         Progress

  `/achievements`                     Achievements (honest placeholder in
                                      the MVP; achievements are Priority
                                      2)

  `/settings`                         Profile and Settings

  `*`                                 Not found page
  -----------------------------------------------------------------------

Use React Router's declarative style (`BrowserRouter`, `Routes`,
`Route`). Check the installed version's documentation for the correct
import path.

------------------------------------------------------------------------

## 12. Styling and Theme Tokens

-   Colours, spacing scale, radius, shadows and font sizes are defined
    once as CSS variables in `styles/tokens.css`, with one set of values
    for Light and one for Dark.
-   Tokens are named by role, not by colour: `bg`, `surface`,
    `surface-muted`, `border`, `fg`, `fg-muted`, `primary`,
    `primary-fg`, `success`, `warning`, `danger`, and so on. Tailwind
    exposes them as utilities (for example `bg-surface`,
    `text-fg-muted`).
-   Because tokens change with the theme, components rarely need `dark:`
    variants.
-   No arbitrary colour values inside components. If a new colour is
    needed, add a token.
-   Accent: professional indigo or blue-violet. Green for success, amber
    for upcoming, red for overdue and errors. Never rely on colour alone
    to show status; pair it with an icon or label.
-   Follow the current stable Tailwind release's official Vite setup
    guide.
-   Respect `prefers-reduced-motion`.

------------------------------------------------------------------------

## 13. Testing Strategy

### Vitest (logic, no browser needed)

-   Zod schemas accept valid data and reject invalid data.
-   Storage adapter tests cover each situation in section 7: first
    launch; valid data; corrupted JSON; invalid envelope; newer schema
    version (original untouched, saving paused, no backup); unavailable
    storage (read throws, no backup, later saves refused even if fake
    storage would accept writes); a `getStorage` function that itself
    throws; save failure (in-memory state preserved, warning, recovery
    after a later successful save); and failed backup (original not
    overwritten).
-   Migration order: a test-only migration must run before
    current-schema validation, using old-shaped data the current schema
    would reject.
-   Schema: a `topicId` without `skillId`, or `skillId` without
    `planId`, is rejected.
-   Theme mirror: written after successful main save using saved theme;
    not written when main save fails; rewritten after later successful
    save; never written in newer-version, unavailable or failed-backup
    sessions; mirror-only failure does not change status.
-   `findDanglingReferences`: reports missing skill, plan and
    task/resource links; reports mismatched task/resource plan-skill and
    skill-topic relationships; reports nothing for clean data.
-   Skill completion: completing all topics completes the skill and sets
    `completedAt`; unchecking a topic makes it incomplete and clears
    `completedAt`; ticking/unticking the skill updates topics; adding a
    topic to a complete skill makes it incomplete; deleting topics
    recalculates it.
-   Newer-version protection through the store: create the store with an
    adapter over fake storage containing newer-version data. Make
    changes and trigger page-close save. Assert the raw `skilltrack:v1`
    text is byte-for-byte unchanged, status remains `newer-version`, app
    state works in memory and `skilltrack:theme` is unchanged.
-   `getWeekRange`: Sunday belongs to the week beginning on the previous
    Monday; Monday starts a new week; month and year boundaries work.
-   Selectors: test all progress, overdue and weekly rules, including
    exclusion of project-only tasks and exclusion of skill/topic
    completions from the weekly goal. Confirm the weekly chart and goal
    use the same week and their totals match.
-   Theme resolution.
-   Roadmap copying does not modify the original.

### Playwright (real browser)

-   Navigation between all pages works on desktop and mobile.
-   Mobile drawer keyboard behaviour: it opens from the keyboard and
    focus moves inside; Tab and Shift+Tab stay inside and wrap; the page
    behind cannot be reached by keyboard while open; Escape, backdrop
    and link click close it; focus returns to the menu button; it has an
    accessible name.
-   Theme choice persists after reload. System follows the emulated
    device preference, including a live change while the page is open.
-   No flash of wrong theme: `<html>` has the correct `data-theme`
    before app JavaScript runs, for Light, Dark and System.
-   No horizontal overflow at 1440px and 390px.
-   No console errors on any page.
-   Newer-version data shows its warning and remains unchanged after
    interaction.
-   Corrupted data shows recovery notice and app still loads.
    Unavailable storage (including a throwing localStorage getter) shows
    the unavailable warning, app works in memory and no write is
    attempted.
-   Each phase's feature flows are tested (create, edit, delete,
    complete and persist after refresh).
-   Capture script captures every page at 1440px and 390px, in Light and
    Dark, into `captures/phase-N/` for Claude Code's and the owner's
    review. Gemini receives only the two-image review set (section 16).

------------------------------------------------------------------------

## 14. Development Phases

Every phase ends with the same gate: lint, unit tests, end-to-end tests
and production build pass; captures are taken; the Gemini review is
completed, explicitly skipped by the owner, or its unavailable/error
outcome is reported under the global workflow; `PLAN.md` and
`docs/LEARNING_NOTES.md` are updated; any `REVIEW.md` actually produced
by the review script is left exactly as written; and the owner approves
before the next phase begins.

### Phase 0: Foundation

Scaffold the project after inspecting the directory, without overwriting
or deleting existing project files; preserve and add to an existing
`README.md`; set up tokens and theme system; build the application shell
(sidebar, mobile navigation, top bar and honest placeholder routes);
implement storage layer and tests; set up Playwright and capture script;
obtain Gemini design and perform the first shell review. Details are in
`PHASE_0_INSTRUCTIONS.md`.

### Phase 1: Learning Core

Learning plan create, edit, delete and list. Roadmap data and Explore
Roadmaps with preview and add-to-My-Learning. Learning Details with
skills and topics, simple and detailed tracking, calculated progress and
skill completion kept consistent with topics (section 6). Shared
components: Modal, ConfirmDialog, form controls, ProgressBar,
StatusBadge and feedback messages. Activity log entries for key actions.

### Phase 2: Tasks and Resources

Task CRUD, completion, due dates, priority, assignment to plans, skills
and projects, filtering and sorting, in-app upcoming and overdue
indicators. Resource CRUD, links to plans, skills and topics,
saved/completed status and curated recommended resources.

### Phase 3: Projects (Basic)

Project CRUD, status, technologies, repository and live links,
calculated progress from assigned tasks and project page. Milestones are
not included (Priority 2).

### Phase 4: Dashboard and Progress

Dashboard built from real data: overview cards, active plans, upcoming
tasks, project overview, recent activity, quick actions and a **minimal
weekly learning goal**. The MVP goal is one editable target in Settings
and a count of completed learning tasks for the current Monday--Sunday
week, using section 6's rule. Progress page with Recharts, using only
real data. Charts need labels and accessible supporting text.

### Phase 5: Hardening

Responsive audit at 1440px and 390px, accessibility pass (keyboard,
focus, contrast, labels), empty/error/edge states, final end-to-end
coverage and final review cycle. Priority 1 is declared stable only
after this phase passes and the owner approves.

**Priority 2 and 3 features are not started until Phase 5 is approved.**

------------------------------------------------------------------------

## 15. Decisions Made in This Plan: Please Confirm

These details were not specified in the product documents, so they were
decided here. The owner can change any of them before implementation.

1.  **Persistence style:** explicit adapter plus subscription instead of
    Zustand's `persist` middleware (section 8).
2.  **Progress rules:** skill, plan and project progress formulas
    (section 6).
3.  **Delete behaviour:** the owner's rules (section 5), extended to
    cover deleting a single topic and removing resources attached to
    deleted items.
4.  **Theme mirror key:** a second tiny localStorage key exists only to
    prevent theme flash. Only the adapter writes it, and only after the
    main data saved successfully (sections 7 and 10).
5.  **Mobile navigation:** a slide-in drawer opened from the top bar,
    because the app has more destinations than fit in a bottom bar. It
    behaves as a modal dialog: accessible name, focus trap, inert
    background and focus restoration to the menu button.
6.  **Weekly goal:** `FEATURES.md` mentions a Dashboard weekly goal and
    also lists weekly goals under Priority 2. The agreed resolution is a
    minimal MVP goal in Phase 4: one editable target in Settings,
    counting completed learning tasks only. Streaks, goal history and
    richer goal management remain Priority 2.
7.  **Unit tests without a DOM library:** the storage adapter receives a
    storage getter, so tests do not need jsdom or a component-testing
    library. Component behaviour is covered by Playwright.
8.  **Week definition:** weekly goal and Progress chart both use the
    current Monday--Sunday week in local time, not a rolling seven days.
9.  **Tasks with no links at all** (no plan, no project) count as
    learning tasks toward the weekly goal. Only project-only tasks are
    excluded.
10. **Consequence of the weekly goal rule:** a learner who only ticks
    skills and topics, and never creates tasks, will not move the weekly
    goal. Their progress still shows in plan progress and Recent
    activity. Revisit after real use if this feels wrong.
11. **Link consistency:** hierarchy rules for tasks and resources
    (section 5), plus the development-only dangling-reference check.
12. **Newer-version data:** no backup is made because the original is
    never touched. Saving, including the theme mirror, is paused for the
    session, so theme changes last only until reload.
13. **Skill completion edge cases:** adding a topic to a complete skill
    makes it incomplete, and deleting every topic leaves the skill in
    its current state with its own checkbox in control again (section
    6).

------------------------------------------------------------------------

## 16. Workflow Integration (Claude Code + Gemini + Playwright)

This plan runs inside the owner's existing global workflow. It does not
replace, copy or restate it.

### The global workflow

The owner's global `CLAUDE.md` (`C:\\Users\\ADMIN\\.claude\\CLAUDE.md`)
imports the global `WORKFLOW.md`
(`C:\\Users\\ADMIN\\.claude\\workflow\\WORKFLOW.md`). Together with
scripts in `C:\\Users\\ADMIN\\.claude\\workflow\\bin\\`, they define
Gemini design and review commands, verdicts, review-round limit, honesty
rules, safety rules and required final summary. These files live outside
the project. They are not copied into it and are never changed from it.
SkillTrack also has its own short project `CLAUDE.md` with
project-specific rules.

### Precedence

The global workflow governs Gemini mechanics: commands, file ownership,
round counting, result/error handling and final summary format. This
plan, phase instruction files and project `CLAUDE.md` may add
SkillTrack-specific requirements and extra owner-approval stops. They
never remove a global safety rule. If a SkillTrack document describes
Gemini mechanics differently from the global workflow, the global
workflow wins.

### What SkillTrack adds on top of the global workflow

-   **Roles:** Claude Code builds and tests. Gemini designs and reviews
    and never edits project files. Playwright is the project's own test
    and capture tool.
-   **`PLAN.md` carries the design requirements.** The design command
    reads `PLAN.md`, not `DESIGN_BRIEF.md`. Each phase's `PLAN.md` must
    therefore include the text of `DESIGN_BRIEF.md` and a design task
    for Gemini, as the phase instructions describe.
-   **Ownership of files:** the global scripts write `DESIGN.md` and,
    for review attempts that produce one, `REVIEW.md`. Claude Code never
    edits or creates them. It must not assume `REVIEW.md` exists:
    `UNAVAILABLE` and `ERROR` may produce no new file, while
    `UNPARSEABLE` may produce a file even though it is not approval.
    Claude Code records decisions in `PLAN.md`, including deviations,
    declined review items and a table of review rounds.
-   **Review outcomes:** `APPROVED`, `CHANGES_REQUESTED`, `UNPARSEABLE`,
    `UNAVAILABLE` and `ERROR` are distinct outcomes. `UNPARSEABLE` is
    not approval. The actual review script may write `REVIEW.md` for
    `UNPARSEABLE`; if it does, leave that file exactly as written and
    record the unparseable outcome. `UNAVAILABLE` or `ERROR` may produce
    no new `REVIEW.md`. Confirm whether the latest attempt produced a
    file; never infer the latest result from a stale file left by an
    earlier attempt. Follow the global workflow's retry and handling
    instructions.
-   **Review rounds:** maximum 3 review rounds per request, counted
    from 1. Each phase is a new request, so the count restarts in every
    phase. `DESIGN_BRIEF.md` section 16 speaks of "three correction
    rounds"; the applicable limit is the global workflow's three review
    rounds.
-   **Gemini design unavailable and low quota:** the global workflow's
    fallback of continuing with Claude Code's own checks cannot replace
    the design. If design still did not succeed after global retry
    handling, Claude Code stops and asks the owner and never writes
    `DESIGN.md` itself. If `agy usage` shows under 10% quota remaining,
    Claude Code stops for the owner's instruction instead of continuing
    without Gemini. All other quota, retry and error handling is the
    global workflow's, unchanged.
-   **Phase gate:** the owner approves each phase before the next
    begins, in addition to global approvals.

### Review coverage and its limit

The review script is limited to two images per round. Each Gemini review
is limited visual coverage: one page, at desktop and mobile, in the
theme the page loads with by default, named in the phase instructions.
It is not approval of every page, theme or interaction. Gemini does not
review the Dark theme, mobile drawer, other pages, keyboard behaviour or
other behaviour unless those are specifically included in the actual
submitted review inputs. An `APPROVED` verdict means only that the
submitted images matched `DESIGN.md`. Everything else is checked by
Claude Code's full captures (every page, both themes, both viewports, in
`captures/phase-N/`), Playwright tests and the owner at the phase gate.
Claude Code must state in every summary exactly what Gemini did and did
not review.

### Folders for images

`screenshots/` belongs to the global workflow and holds only the
two-image review set that the global capture script writes for the page
under review. Whether the script clears older images itself must not be
assumed; Phase 0 instructions require Claude Code to inspect the actual
script and check folder contents before every review. `captures/` holds
the project's full Playwright captures and is never read by the global
scripts.

### Technology and architecture decisions

Technology and architecture decisions stay with the owner. If something
in this plan turns out to be unworkable, stop and propose an
alternative. Do not change it unilaterally.

------------------------------------------------------------------------

## 17. Scope Guard

Do not build in any phase: - Anything from `FEATURES.md` Priority 2 or 3
before Phase 5 approval. - Placeholder controls that look functional but
do nothing (for example a search box or notification bell with no
behaviour). - Invented statistics or fake data presented as the user's
data. - Any dependency, service or architecture change not approved by
the owner. - Any overwriting or deletion of existing project files such
as the product documents or project `CLAUDE.md`. - Any attempt to
modify, copy or delete the global `CLAUDE.md` or `WORKFLOW.md`; they
live outside the project and are never project files.
