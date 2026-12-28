# SkillTrack — Phase 1 Plan (Learning Core)

> Current phase. The Phase 0 record follows unchanged below this Phase 1 section.
> Phase 1 instruction file: `docs/planning/PHASE_1_INSTRUCTIONS.md` (approved by the owner).
> Round numbering for Phase 1 starts again at 1.

## P1.1 Goal

Implement Learning Core on top of the approved Phase 0 foundation: learning plan
CRUD, Explore Roadmaps with preview and add-to-My-Learning, and Learning Details
with skills and topics (simple and detailed tracking, calculated progress and
skill completion kept consistent with topics). No Phase 2+ features.

## P1.2 Preflight findings

- The owner approved Phase 0 and `docs/planning/PHASE_1_INSTRUCTIONS.md`, and
  approved using the project Playwright script to create a real plan for the
  Learning Details review screenshots (see P1.8).
- Git: Phase 0 is committed at `690d839`. The only working-tree change is the
  new owner-added `docs/planning/PHASE_1_INSTRUCTIONS.md` (untracked). No other
  tracked or untracked project changes were present at preflight.
- Baseline run before any edits: `npm test` → 6 files, 59 tests passed;
  `npm run test:e2e` → 50 tests passed.
  - Environment note: this shell session started with a lowercase `c:` working
    directory, which made Vite/Vitest 5 fail on Windows with a relative
    executable path. Running npm commands after `cd "C:/..."` (uppercase drive)
    restores the baseline. `node_modules` was reinstalled from the unchanged
    lockfile (`npm ci`) while diagnosing; `package.json` and `package-lock.json`
    were not changed.
- Gemini quota before design: 98% remaining (above the 10% stop threshold).
- Existing state checked: `src/store/useAppStore.js` wires actions as inline
  methods inside `createAppStore` (`setTheme` via `set(...)`), with the
  subscription + `adapter.save()` + `pagehide` save unchanged. The planned
  `src/store/actions/` folder, `src/lib/selectors.js`, `src/lib/skillCompletion.js`
  and `src/data/roadmaps.js` do not exist in the committed Phase 0 code and will
  be created new. This is recorded as a difference from the instruction's
  assumption that `selectors.js` existed from Phase 0.
- Global workflow scripts unchanged: `agy-run.mjs` design/review and
  `shoot.mjs`; `shoot.mjs` writes `desktop.png` and `mobile.png` to the output
  folder without clearing older files.

## P1.3 Scope (build)

- Store actions in `src/store/actions/plans.js`, `skills.js`, `topics.js`,
  `activity.js`, wired as store methods in `createAppStore` following the
  Phase 0 `setTheme` pattern.
- `src/lib/skillCompletion.js` with pure `syncSkillCompletion(skill, topics, now)`.
- `src/lib/selectors.js` with `getSkillProgress` and `getPlanProgress`.
- Zod input validation added to `src/storage/schema.js` (no second validation
  layer); forms use the same schemas for inline messages.
- Static frozen roadmaps in `src/data/roadmaps.js`: Frontend Development,
  Backend Development and UI/UX Design, each with ordered skills and topics.
- `createPlanFromRoadmap(roadmap)` deep copy with new IDs.
- Activity logging only for `plan-created`, `skill-completed`, `topic-completed`
  with plain-text labels.
- Shared components: `Modal`, `ConfirmDialog`, labeled form controls, `ProgressBar`,
  `StatusBadge`, toast/feedback messages.
- Real pages: My Learning (`/learning`), Explore Roadmaps (`/roadmaps`), Roadmap
  Preview (`/roadmaps/:roadmapId`), Learning Details (`/learning/:planId`).
- Unit tests for actions, completion logic, selectors, validation, ordering,
  activity logging and roadmap copying; Playwright tests for the new flows;
  Phase 0 suites kept passing.
- Phase 1 captures in `captures/phase-1/`; two-image review set in `screenshots/`
  for Learning Details; Gemini design and review; documentation and learning notes.

## P1.4 Not building in Phase 1

- Resources and tasks of any kind (including "create smaller learning tasks"),
  with no resource/task entry point, disabled control or hint in Learning Details
  (owner decision A).
- Projects, achievements, Dashboard, Progress page, Priority 2/3 features.
- Recharts or any new dependency; no stack, architecture, storage or data-model
  field changes.
- No speculative cleanup for tasks/resources that do not exist yet.
- No automatic plan completion; no activity logging for edits, status changes,
  un-completions or deletes.

## P1.5 Settled behaviour to implement

- **Plan status is manual:** `updatePlan` may set `status` to `completed` or
  `active`; completing every skill never changes `plan.status`; calculated
  progress and manual status are independent.
- **Roadmap defaults:** `startDate` = `getTodayString()`, `targetDate: null`,
  `status: 'active'`; single-click add with no date form.
- **Roadmap copy:** deep copy skills/topics with new IDs; every copied skill and
  topic `completed: false`, `completedAt: null`; `sourceRoadmapId` set; exactly
  one `plan-created` activity entry; never calls `createSkill`/`createTopic` in a
  loop; no completion activity entries; original roadmap never mutated.
- **Ordering:** new skill/topic `order` = highest existing sibling order + 1, or
  0 when none; deletes leave remaining order values unchanged (gaps allowed);
  render lists sorted ascending by order; no renumbering of stored data.
- **Cascades:** deletePlan removes plan, its skills and its topics; deleteSkill
  removes skill and its topics; deleteTopic removes topic; activity entries are
  preserved unchanged; no resource/task cleanup wrote yet. `findDanglingReferences`
  used in unit tests for deletes/link changes and as development-mode assertion.
- **syncSkillCompletion transitions** (pure, deterministic `now` passed by the
  calling action, never read from the clock inside):
  - A (no topics): skill checkbox sets `completed: true, completedAt: now` or
    `completed: false, completedAt: null`.
  - B (≥1 topics): creating a topic on a complete skill makes it incomplete
    (`completed: false, completedAt: null`); creating on incomplete leaves it;
    completing the last incomplete topic completes the skill with `now`;
    completing while others remain leaves skill unchanged; un-completing any
    topic on a complete skill makes it incomplete and clears `completedAt`;
    un-completing on incomplete leaves skill unchanged; ticking an incomplete
    skill marks all topics complete (already-complete topics keep original
    `completedAt`, newly complete get `now`) and sets skill complete with `now`;
    ticking a complete skill marks all topics incomplete and clears their
    `completedAt` and the skill's; deleting the last incomplete topic completes
    the skill with `now`; deleting an incomplete topic while others remain
    leaves skill status; deleting an already-complete topic re-evaluates and
    falls through to C if no topics remain.
  - C (deleting the skill's last remaining topic): skill keeps its existing
    `completed`/`completedAt` exactly; its own checkbox becomes authoritative again.
- **Activity events:** only `plan-created` (scratch or roadmap), `skill-completed`
  (transition to complete) and `topic-completed` (transition to complete); plain
  text labels; no edit/status/un-complete/delete entries.
- **Validation:** plan title and category required non-empty after trim; startDate
  valid `YYYY-MM-DD`; optional targetDate valid and on/after startDate; skill
  title required, optional targetDate valid; topic title required. `updatePlan`
  validates `{ ...currentPlan, ...changes }` as a whole before any write; rejected
  updates leave stored data unchanged. Date comparison uses calendar/string
  comparison or `dates.js`, never `new Date(dateString)`.
- **Selectors:** `getSkillProgress` 0/1 for topic-less skill, completed/total
  topics otherwise; `getPlanProgress` average of skills' progress as percentage,
  `null` for a plan with no skills (never `0%`).

## P1.6 File structure additions and focused changes

```text
src/
  data/
    roadmaps.js              frozen static roadmap templates
  lib/
    skillCompletion.js       pure syncSkillCompletion(skill, topics, now)
    selectors.js             getSkillProgress, getPlanProgress
  store/
    actions/
      activity.js            logActivity
      plans.js               createPlan, updatePlan, deletePlan, createPlanFromRoadmap
      skills.js              createSkill, updateSkill, deleteSkill, toggleSkillComplete
      topics.js              createTopic, updateTopic, deleteTopic, toggleTopicComplete
    useAppStore.js           wires new actions as store methods (Phase 0 pattern)
  storage/
    schema.js                adds plan/skill/topic input schemas (entity fields unchanged)
  components/
    Modal.jsx, ConfirmDialog.jsx, form controls, ProgressBar.jsx,
    StatusBadge.jsx, Toast/Feedback, existing components reused
  features/
    learning/                My Learning page, plan card, plan form, Learning Details
    roadmaps/                Explore Roadmaps, roadmap card, Roadmap Preview
```

Existing Phase 0 files stay and are extended only where needed. `DESIGN.md` and
`REVIEW.md` remain owned by the global scripts.

## P1.7 Design requirements (full text of DESIGN_BRIEF.md)

# SkillTrack --- UI/UX Design Brief

## 1. Design Objective

Create a modern, polished and professional SaaS-style application that
makes learning and personal development feel organised and manageable.

The interface should communicate: - Clarity. - Progress. - Focus. -
Productivity. - Professionalism. - Simplicity.

SkillTrack should look like a credible product that could be used daily
by students, developers and professionals.

## 2. Overall Visual Direction

Use a modern productivity-dashboard aesthetic.

The interface should feature: - Clean layouts. - Clear visual
hierarchy. - Consistent spacing. - Well-designed cards. - Subtle borders
and shadows. - Readable typography. - Balanced use of colour. -
Carefully designed empty states. - Smooth but restrained interactions.

Avoid: - Excessive gradients. - Excessive glassmorphism. - Too many
decorative elements. - Overcrowded dashboards. - Unnecessary
animations. - Childish gamification. - Inconsistent component styles.

The interface should prioritise usability over decoration.

## 3. Colour System

Develop a consistent colour system that supports Light and Dark themes.

A possible starting direction is:

### Primary colour

Use a professional indigo or blue-violet accent to communicate focus,
progress and technology.

### Supporting colours

-   Green for completed activities and positive progress.
-   Amber for warnings and upcoming deadlines.
-   Red for errors and overdue items.
-   Neutral greys for backgrounds, borders and secondary text.

These colours should be used consistently and should not overwhelm the
interface.

Define colours using reusable CSS variables or design tokens.

Do not scatter arbitrary colour values throughout components.

## 4. Typography

Use a modern, highly readable sans-serif typeface.

Typography should establish a clear hierarchy between: - Page titles. -
Section headings. - Card titles. - Body text. - Descriptions. -
Labels. - Supporting information.

Use consistent font sizes, weights and line heights.

Avoid excessively small text, especially on mobile screens.

## 5. Application Layout

### Main desktop layout

Use a dashboard-style application structure.

The main layout should contain:

**Sidebar** - SkillTrack logo and name. - Dashboard. - My Learning. -
Explore Roadmaps. - My Tasks. - My Projects. - Progress. -
Achievements. - Profile and Settings.

**Main content area** - Page heading. - Relevant actions. - Main page
content. - Cards, lists, charts or tables where appropriate.

**Top navigation area**

May contain: - Page context or breadcrumb. - Search, where useful. -
Notification indicator. - User profile menu. - Theme-related access
where appropriate.

The layout should remain consistent across the application.

### Mobile layout

The desktop sidebar should not simply be squeezed onto mobile.

Use an appropriate mobile navigation pattern, such as a collapsible
navigation drawer or compact bottom navigation.

Ensure that the primary actions remain easy to access.

## 6. Dashboard Design

The dashboard should provide a useful summary without overwhelming the
user.

Suggested content order: 1. Welcome section. 2. Key learning statistics.
3. Active learning plans. 4. Upcoming tasks. 5. Project overview. 6.
Weekly learning goal. 7. Recent activity.

Use cards and progress indicators where they improve understanding.

Every statistic must be derived from actual application data.

## 7. Learning Plan Design

Learning plans should be easy to browse and understand.

Each plan card may show: - Plan title. - Short description. -
Category. - Progress percentage. - Completion indicator. - Number of
skills. - Optional target date.

The plan details page should clearly distinguish completed, active and
upcoming learning activities.

Use expandable sections for detailed topics and tasks.

## 8. Roadmap Design

Roadmaps should communicate a clear learning journey.

Each roadmap should show: - Title. - Description. - Difficulty. -
Estimated duration, when defined. - Skills or stages. - A clear preview
action. - An action to add the roadmap to My Learning.

Use visual stage indicators where useful.

Do not make roadmaps unnecessarily complicated.

## 9. Task Design

Tasks should be easy to scan and manage.

Use clear visual distinctions for: - Pending tasks. - Completed tasks. -
Upcoming deadlines. - Overdue tasks. - High-priority tasks.

Provide useful filtering and sorting controls.

Task creation and editing should use simple, accessible forms.

## 10. Project Design

Projects should be presented in a clean card or list layout.

Each project should communicate: - Project name. - Description. -
Status. - Progress. - Relevant dates. - Technologies used.

Project details should organise milestones, tasks and links into clear
sections.

Do not overload the project overview with every detail.

## 11. Progress and Achievement Design

Use charts, progress bars and achievement cards to communicate real
progress.

Charts should have: - Clear labels. - Understandable scales. -
Meaningful data. - Responsive dimensions. - Accessible supporting text.

Achievement elements should be subtle and professional.

## 12. Light, Dark and System Themes

Theme support is a core design requirement, not a decorative
afterthought.

Implement three modes:

### Light

Use light backgrounds, readable dark text and appropriate borders.

### Dark

Use dark neutral backgrounds, readable light text and carefully selected
accent colours.

### System

Follow the operating system or browser's preferred colour scheme.

System should be the default for new users.

### Behaviour

-   Detect the system preference.
-   React to system preference changes when System mode is active.
-   Preserve manually selected Light or Dark mode.
-   Persist the user's selection.
-   Apply the selected theme across every page and component.
-   Ensure charts, forms, modals, menus and notifications support both
    themes.
-   Avoid a visible flash of the wrong theme during initial page
    loading.

Use centralised theme tokens rather than implementing themes separately
in every component.

## 13. Responsive Design

The application must work well across: - Large desktop screens. -
Standard laptop screens. - Tablets. - Mobile phones.

Test at a minimum of: - Desktop: 1440px viewport width. - Mobile: 390px
viewport width.

### Responsive requirements

-   No horizontal overflow.
-   No clipped content.
-   Navigation must remain usable.
-   Cards should adapt to available width.
-   Forms should remain accessible.
-   Tables should have an appropriate mobile presentation.
-   Buttons and interactive controls should be comfortable to use.
-   Text should remain readable.

Do not treat responsive design as a final cosmetic task. Consider it
throughout development.

## 14. Components and Consistency

Build reusable components where appropriate.

Potential shared components include: - Sidebar. - Top navigation. - Page
header. - Statistic card. - Learning plan card. - Roadmap card. -
Project card. - Task item. - Progress bar. - Status badge. - Modal. -
Form controls. - Empty state. - Confirmation dialog. - Toast or feedback
message.

Components should use consistent spacing, typography, colours and
interaction patterns.

Avoid creating separate versions of the same component without a clear
reason.

## 15. Accessibility and Interaction

The interface should support: - Clear keyboard focus. - Accessible form
labels. - Appropriate colour contrast. - Meaningful button labels. -
Clear validation messages. - Understandable status indicators. -
Appropriate confirmation before destructive actions.

Do not rely on colour alone to communicate status.

Animations should be restrained and should respect reduced-motion
preferences.

## 16. Design Review Requirements

Gemini should review the implemented interface using screenshots.

The visual review should check: 1. Visual hierarchy. 2. Alignment and
spacing. 3. Typography. 4. Colour consistency. 5. Component consistency.
6. Desktop layout. 7. Mobile layout. 8. Light theme. 9. Dark theme. 10.
Usability and accessibility concerns.

Review screenshots at 1440px and 390px.

When issues are found, provide specific, actionable corrections rather
than vague opinions.

The implementation should go through the agreed review and correction
process, with a maximum of three correction rounds for each review
cycle.

## 17. Final Design Standard

SkillTrack should feel like a cohesive, production-quality SaaS product.

Every screen should appear to belong to the same application.

The design must support the actual functionality and should never use
attractive but misleading placeholder interactions.

## P1.8 Phase 1 design task (for Gemini)

Extend the existing SkillTrack design system (from the approved Phase 0
`DESIGN.md` / tokens in `src/styles/tokens.css`) to cover the Phase 1 Learning
Core. Keep the established look: neutral slate surfaces, indigo/blue-violet
primary, restrained semantic colours, 1px borders, 12px card radius, 240px
desktop sidebar and existing typography. Produce concrete, numbered spec values
for the new components and pages below. Do not redesign Phase 0 elements.

Existing tokens to keep (Light / Dark hex):
- `--bg` #F8FAFC / #0B0F19; `--surface` #FFFFFF / #111827; `--surface-muted` #F1F5F9 / #1E293B
- `--border` #E2E8F0 / #1F2937; `--border-strong` #CBD5E1 / #334155
- `--fg` #0F172A / #F8FAFC; `--fg-muted` #475569 / #94A3B8
- `--primary` #4F46E5 / #6366F1; `--primary-hover` #4338CA / #818CF8; `--primary-fg` #FFFFFF; `--primary-subtle` #EEF2FF / #1E1B4B
- `--success` #15803D / #22C55E; `--success-subtle` #DCFCE7 / #052E16
- `--warning` #B45309 / #F59E0B; `--warning-subtle` #FEF3C7 / #451A03
- `--danger` #B91C1C / #EF4444; `--danger-subtle` #FEE2E2 / #450A0A
- `--radius-sm` 6px, `--radius-md` 8px, `--radius-lg` 12px, `--shadow-sm` subtle.

Specify in DESIGN.md:

1. **Buttons** — full set (primary, secondary, ghost, danger/confirm-destructive),
   small/compact variants, icon buttons, hover/active/disabled/focus-visible.
2. **Form controls** — labeled text input, textarea, select, date input,
   inline error message style (colour + icon/text, never colour alone),
   required markers, field spacing, form grid on desktop and single column on
   mobile, modal form layout and footer actions.
3. **Modal** — overlay, panel dimensions (max-width, padding, radius, shadow),
   header (title + close), body, footer, scroll behaviour for long forms on
   mobile 390px, focus ring and reduced motion.
4. **ConfirmDialog** — danger/warning icon treatment, title, body listing what
   will be removed and what will be kept, cancel/confirm buttons and order.
5. **ProgressBar** — track/fill heights, radius, colour by progress/completion
   (primary vs success), percentage label treatment, and an explicit empty
   state for a plan with no skills (never 0%).
6. **StatusBadge** — plan status `active` / `completed` and roadmap difficulty
   levels (e.g. Beginner/Intermediate/Advanced) with colour + icon/label pairs.
7. **Toast / feedback message** — position, size, success/info/danger tones,
   icon, auto-dismiss timing (or close behaviour), stacking, mobile placement,
   accessible live-region behaviour.
8. **Empty states** — My Learning with no plans (create plan + Explore Roadmaps
   link), roadmap preview/list, and invalid/missing planId on Learning Details;
   include icon container, heading, supporting text and actions.
9. **My Learning page (`/learning`)** — page header with primary "Create plan"
   action, active/completed filter control, responsive plan card grid/list at
   1440px and 390px (fields: title, description, category, status badge,
   progress bar, skill count, optional target date, edit/delete actions), plan
   card hover/focus and click target behaviour.
10. **Plan form modal** — create/edit plan fields (title, description, category,
    start date, target date, status when editing), validation message placement,
    save/cancel actions, mobile layout.
11. **Explore Roadmaps (`/roadmaps`)** — header, roadmap card grid/list fields
    (title, description, difficulty badge, estimated duration, skill count,
    preview action), responsive behaviour.
12. **Roadmap Preview (`/roadmaps/:roadmapId`)** — header with title/difficulty,
    description/duration metadata, ordered skill/topic structure with stage
    indicators, "Add to My Learning" primary action, invalid roadmap state,
    desktop/mobile layout.
13. **Learning Details (`/learning/:planId`)** — page header (plan title,
    category, status badge, edit/delete plan actions), summary card with
    description/dates/progress bar/skill count, ordered skill list cards with
    expand/collapse control, skill progress, completion checkbox/control,
    topic sub-list with independent checkboxes, add-skill and add-topic actions,
    edit/delete controls for skills and topics, empty skill/topic states,
    invalid planId state. Show how simple tracking (no topics) differs visually
    from detailed tracking (topics present). Do not include any resource or task
    UI or hints.
14. **Mobile behavior (390px)** for every section, including modal/dialog sizing,
    stacked actions and no horizontal overflow.
15. **Accessibility notes** — focus rings, labels, error announcements, modal
    focus trap/Escape/backdrop and focus restoration, status not by colour
    alone, contrast and reduced motion.
16. **Light and Dark theme** values using the existing tokens; only propose new
    tokens if genuinely needed and provide both theme values.

Review page decision (owner decision B): Learning Details, `/learning/:planId`,
at 1440px and 390px in the default Light-resolved theme, with a real plan
created through the UI by adding the Frontend Development roadmap. Review
capture substitution (approved by owner): because global `shoot.mjs` launches a
fresh empty context and would show an empty/not-found Learning Details page, the
project Playwright script creates the plan through the real UI, then captures
`/learning/:planId` into `screenshots/desktop.png` and `screenshots/mobile.png`
only. Exact setup: open `/roadmaps`, open the Frontend Development roadmap
preview, click "Add to My Learning" (creates plan titled "Frontend Development"
with all roadmap skills/topics, startDate = today, targetDate null, status
active), then capture the resulting Learning Details page in the default theme.
This substitution and the steps will be repeated in the final handoff.

## P1.9 Test plan

- Vitest: every `syncSkillCompletion` transition row including case C and
  deleting an already-complete topic; determinism (`now` exact, same output
  twice); plan status independence from skill completion; `getSkillProgress` /
  `getPlanProgress` including no-topics/no-skills; plan/skill/topic CRUD and
  cascade deletes with `findDanglingReferences`; activity entries preserved
  after delete; `createPlanFromRoadmap` new IDs/deep copy/immutability/all
  incomplete/exactly one plan-created and no completion entries; activity
  logging only the three approved events; validation rules and boundary cases,
  merged `updatePlan` rejection leaving data unchanged, time-zone-independent
  date comparisons; ordering rules; Phase 0 unit/schema/storage tests unchanged.
- Playwright: plan create/edit/delete + reload persistence; roadmap add then
  edit result leaves roadmap source unchanged; skill expand/topic toggle and
  skill completion UI updates; delete via ConfirmDialog with stated removal
  matching actual removal (including skill's last remaining topic preserving
  prior completion state); manual plan completion persists and is not
  automatic; no console errors or horizontal overflow at 1440/390 on the three
  pages; Phase 0 suite still passes.
- Final: lint, unit tests, Playwright, production build, captures.

## P1.10 Design and review status

- **Gemini design:** ran. Command:
  `node C:\Users\ADMIN\.claude\workflow\bin\agy-run.mjs design --plan PLAN.md --out DESIGN.md --request "..."`
  Result: `DESIGN_OK`. The global script wrote a new `DESIGN.md` for Phase 1
  with its `DESIGN generated by agy` stamp; Claude Code did not edit it.
- **Gemini review:** two rounds of a maximum of 3; round numbering restarted at 1
  for Phase 1. Latest result: `APPROVED` (round 2).
- **Review page and theme:** Learning Details, `/learning/:planId`, at 1440px and
  390px in the default System theme (resolved to Light in headless Chromium),
  with a real plan created through the UI.
- **Review coverage limit:** the Gemini review covered only those two images of
  Learning Details in Light. It does not approve the Dark theme, modals, other
  pages, keyboard behaviour or storage states; those are covered by
  `captures/phase-1/` and the Playwright tests.

### Review-round record (Phase 1)

| Round | Command / inputs | Result | New `REVIEW.md` produced? | Notes |
| --- | --- | --- | --- | --- |
| 1 | `review --design DESIGN.md --shots screenshots --out REVIEW.md --round 1 --max 3`; `screenshots/desktop.png`, `screenshots/mobile.png` (Learning Details, default Light) | `CHANGES_REQUESTED` | Yes, `REVIEWED_BY: agy`, `round=1/3`, `verdict=CHANGES` | Items: (1) desktop top bar right side empty; (2) mobile top bar right side empty; (3) `Profile & Settings` not bottom-pinned; (4) mobile skill card progress pill wraps onto its own line. Fixed (2) with the mobile theme toggle, (3) with a bottom-pinned sidebar group, (4) by grouping progress + actions on line 2, and added the desktop/mobile theme toggle from (1). Declined the notification indicator and user avatar/menu parts of (1) — see P1.11. Re-ran lint, unit tests, all Playwright tests, captures and review images before round 2. |
| 2 | `review --design DESIGN.md --shots screenshots --out REVIEW.md --round 2 --max 3`; refreshed `screenshots/desktop.png`, `screenshots/mobile.png` | `APPROVED` | Yes, `REVIEWED_BY: agy`, `round=2/3`, `verdict=APPROVED` | No further corrections requested. Review stopped after round 2. |

### Review capture substitution (owner-approved)

The global `shoot.mjs` launches a fresh empty browser context, so it cannot show
a real Learning Details page with a saved plan. The owner approved using the
project's Playwright script instead. `e2e/review-capture.mjs` (`npm run capture:review`)
writes exactly two files: `screenshots/desktop.png` and `screenshots/mobile.png`.
Before each review, `screenshots/` was checked to contain only those two files.

Exact setup steps (reproducible):

1. Start the dev server (`npm run dev -- --port 5173 --strictPort`).
2. Open a fresh Chromium context on `/roadmaps` and click **Add to My Learning**
   on the **Frontend Development** roadmap card.
3. Read the new plan ID from `skilltrack:v1` in localStorage (the plan with
   `sourceRoadmapId: "frontend-development"`).
4. Open `/learning/:planId`, set viewport to 1440×900, expand the first skill
   **HTML & CSS Fundamentals** (`Show topics for HTML & CSS Fundamentals`), and
   save a full-page screenshot as `screenshots/desktop.png`.
5. Set viewport to 390×844, reload the same plan URL, expand
   **HTML & CSS Fundamentals** again, and save a full-page screenshot as
   `screenshots/mobile.png`.
6. Theme: System (default), resolved to Light in headless Chromium.

Plan used for the round-2 review (`capture:review` output): plan title
**Frontend Development**, start date **2026-12-27** (today), target date
`null`, status **active**, 4 skills (HTML & CSS Fundamentals, JavaScript
Fundamentals, React Basics, Tooling & Build Basics), 16 topics. Plan IDs are
generated randomly on each run (round-2 run: `26626239-7bdd-45bf-8abb-76df30f1490d`);
the content and setup steps above are deterministic.

## P1.11 Deviations from DESIGN.md

1. **Top bar — notification indicator and user avatar/menu not added
   (round 1 item 1 declined in part).** The functional Light/Dark theme toggle
   was added on desktop and mobile (round 1 items 1 and 2). The notification
   indicator and user avatar/menu are not implemented because the project rules
   forbid controls that do nothing (`CLAUDE.md`: "Do not add controls that do
   nothing or invent data"; `TECHNICAL_PLAN.md` section 17: "Placeholder controls
   that look functional but do nothing"), and notifications and profile
   management are not Phase 1 features. Adding them would be misleading UI.
2. **My Learning — inline search input not added (DESIGN.md section 2.1).**
   Phase 1 scope requires the active/completed filter, plan cards and plan CRUD;
   search is not in the approved Phase 1 requirements, so no unapproved search
   control was added. The filter strip is present; the real plan count is shown
   on the right.
3. **Token names and typography kept from Phase 0.** DESIGN.md renamed the
   colour tokens (for example `--bg-canvas`, `--text-primary`); the app keeps the
   approved Phase 0 role-based variable names and values in
   `src/styles/tokens.css` and maps them to the same roles, adding only
   `--surface-elevated` and `--shadow-hover` for toasts and hover elevation.
   The system font stack is kept instead of downloading Inter/JetBrains Mono (no
   external font download in this project). Phase 1 typography sizes (H1 28/24,
   H2 20/18, controls 14, labels 12) follow DESIGN.md.
4. **Plan card actions are visible Edit/Delete icon buttons** instead of an
   overflow action menu (DESIGN.md section 2.1); the visible buttons are the
   closest accessible equivalent and keep every action reachable.
5. **Review capture substitution (owner-approved):** the project Playwright
   script is used instead of global `shoot.mjs` to create a real plan and capture
   Learning Details; exact steps are in P1.10. The substitution and setup steps
   are repeated in the final handoff.
6. **`syncSkillCompletion` has an optional fourth `action` argument** (`'sync'`
   default, `'toggle-skill'` for `toggleSkillComplete`). The Step 3 transition
   tables require different outcomes from identical `(skill, topics, now)` inputs
   (for example, ticking an incomplete skill with incomplete topics must complete
   all topics, while adding a topic must leave the skill incomplete). The
   optional argument keeps all completion rules in the one pure function; the
   three documented parameters stay `skill, topics, now`.
7. **External icon/file scope unchanged:** no extra UI controls beyond approved
   Phase 1 features; no tasks/resources/projects/dashboard/progress UI.

## P1.12 Outstanding items and known limitations

- Phase 2 has not started and must wait for the owner's explicit approval of
  Phase 1.
- The notification indicator and user avatar/menu from DESIGN.md are not
  implemented by design (declined part of round 1 item 1; see P1.11).
- The My Learning search input from DESIGN.md is not implemented (not in
  approved Phase 1 scope; see P1.11).
- Gemini's Phase 1 review was limited to the two `/learning/:planId` images in
  the default Light theme. Dark theme, modals, My Learning, Explore Roadmaps,
  Roadmap Preview, keyboard behaviour and storage states were checked by Claude
  Code through `captures/phase-1/` and Playwright, not by Gemini.
- Recharts remains approved but uninstalled until Phase 4 needs charts.
- Phase 0 Playwright/unit tests were kept passing unchanged (no Phase 0 test
  needed modification for Phase 1); new Phase 1 tests were added alongside them.

## P1.13 Phase 1 checklist

- [x] Preflight and baseline Phase 0 suite (59 unit, 50 e2e passed before edits)
- [x] Gemini quota check (98% remaining) and design (`DESIGN_OK`)
- [x] Store actions plans/skills/topics/activity wired into `createAppStore`
- [x] `syncSkillCompletion` and selectors
- [x] Zod input validation and form integration
- [x] Frozen roadmap data and `createPlanFromRoadmap`
- [x] Shared components (Modal, ConfirmDialog, form controls, ProgressBar, StatusBadge, Toast/Feedback, ThemeToggle, Button, EmptyState)
- [x] My Learning, Explore Roadmaps, Roadmap Preview, Learning Details pages
- [x] Unit tests (15 files, 155 tests) and Playwright tests (70 tests)
- [x] Captures `captures/phase-1/` (48 images) and review set `screenshots/`
- [x] Gemini review rounds 1 (`CHANGES_REQUESTED`) and 2 (`APPROVED`)
- [x] README, PLAN and LEARNING_NOTES updates
- [x] Final verification and owner handoff
- [ ] Owner review and approval of Phase 1 (required before Phase 2)

## P1.14 Commands and results (Phase 1)

| Command | Result |
| --- | --- |
| `npm test` (baseline before edits) | 6 files, 59 tests passed (after running from an uppercase `C:` working directory; see P1.2) |
| `npm run test:e2e` (baseline before edits) | 50 tests passed |
| `agy-run.mjs design ...` | `RESULT: DESIGN_OK`; new `DESIGN.md` written by the global script |
| `npm run lint` | Passed, no errors or warnings |
| `npm test` | 15 test files, 155 tests passed (Phase 0's 59 unchanged + 96 Phase 1 tests) |
| `npm run build` | Passed (Vite 8.4.6 production build) |
| `npm run test:e2e` | 70 Playwright tests passed (50 Phase 0 + 20 Phase 1) |
| `npm run capture` | 48 PNG captures written to `captures/phase-1/` |
| `npm run capture:review` | `screenshots/desktop.png` and `screenshots/mobile.png` written from the real Frontend Development plan |
| `agy-run.mjs review ... --round 1 --max 3` | `RESULT: CHANGES_REQUESTED`; new `REVIEW.md` written (`REVIEWED_BY: agy`, round 1) |
| `agy-run.mjs review ... --round 2 --max 3` | `RESULT: APPROVED`; new `REVIEW.md` written (`REVIEWED_BY: agy`, round 2) |

---

# SkillTrack — Phase 0 Plan (Foundation)

## 1. Goal

Establish the technical foundation of SkillTrack only. Phase 0 delivers a working
Vite + React (JavaScript) project with Tailwind CSS and central Light/Dark design
tokens, a Light/Dark/System theme system with no flash of wrong theme, an
accessible application shell and honest placeholder routes, a Zod data schema with
defaults, migrations, integrity checks and a safe localStorage adapter, an initial
Zustand store, Vitest unit tests, Playwright end-to-end tests, full captures and
the two-image Gemini visual review.

**No Priority 1, 2 or 3 product features are implemented in Phase 0.** There is no
learning-plan CRUD, roadmap data, task/resource/project management, achievements,
dashboard statistics or weekly goal logic.

## 2. Preflight findings (read-only)

- Working directory / repo root:
  `C:\Users\ADMIN\Documents\ASHRAF\Programming Languages\frontend\projects\big projects\Skill-Track`
- Git already initialised, branch `main` tracking `origin/main`
  (`https://github.com/ashrafsoftech/skilltrack.git`), clean at preflight.
- Existing files at preflight: `CLAUDE.md`, `DESIGN_BRIEF.md`, `FEATURES.md`,
  `PHASE_0_INSTRUCTIONS.md`, `PRODUCT.md`, `README.md`, `TECHNICAL_PLAN.md`.
  No `package.json`, `.gitignore`, `src/`, `screenshots/`, `captures/`, `docs/` or
  `e2e/` existed. The existing `README.md` is preserved and extended, not replaced.
- Versions at preflight: Node `v24.12.0`, npm `11.6.2`, Git `2.50.0.windows.2`.
- Global workflow inspected (read-only): `agy-run.mjs` and `shoot.mjs`.
  - `design` copies `PLAN.md` to a scratch folder and writes `DESIGN.md` with an
    `<!-- DESIGN generated by agy | ... -->` stamp; prints `RESULT: DESIGN_OK`,
    `UNAVAILABLE` or `ERROR`.
  - `review` reads `DESIGN.md` plus `screenshots/desktop.png` (1440px) and
    `screenshots/mobile.png` (390px) only, writes `REVIEW.md` with a
    `<!-- REVIEWED_BY: agy | ... -->` stamp and prints `RESULT: APPROVED`,
    `CHANGES_REQUESTED`, `UNPARSEABLE`, `UNAVAILABLE` or `ERROR`. It does **not**
    clear the `screenshots/` folder.
  - `shoot.mjs` writes `desktop.png` (1440x900) and `mobile.png` (390x844),
    full page, into the output folder. It overwrites those two filenames only.
- Gemini quota check (`agy usage`): 84% remaining (above the 10% stop threshold).
- `agy` is available on PATH; Playwright Chromium is available in the local cache.

## 3. Approved stack (installed versions)

| Area | Package | Version |
| --- | --- | --- |
| Build tool | vite | 8.4.6 |
| React plugin | @vitejs/plugin-react | 6.4.0 |
| UI | react / react-dom | 19.3.1 |
| Routing | react-router | 8.5.5 |
| State | zustand | 5.1.1 |
| Validation | zod | 4.6.7 |
| Styling | tailwindcss / @tailwindcss/vite | 4.3.5 |
| Icons | lucide-react | 1.96.0 |
| Unit tests | vitest | 5.1.2 |
| Browser tests | @playwright/test | 1.66.1 |
| Lint | eslint (official Vite template) | 10.17.0 |

JavaScript only — no TypeScript. Recharts is approved for the Progress page
(Phase 4) and is intentionally not installed yet because Phase 0 has no charts.
No other dependencies added.

## 4. File structure (Phase 0)

```text
skilltrack/
  PLAN.md
  README.md (extended)
  docs/LEARNING_NOTES.md
  captures/phase-0/            full Playwright captures
  screenshots/                 two-image Gemini review set only
  e2e/                         Playwright tests + capture script
  public/
  index.html                   includes the pre-paint theme script
  src/
    main.jsx
    app/
      App.jsx
      routes.jsx
      layout/                  AppShell, Sidebar, TopBar, MobileNav, StorageNotice
    components/                shared presentational pieces used by the shell
    features/                  placeholder page components for each route
    storage/                   schema.js, defaults.js, migrations.js, integrity.js, adapter.js
    store/                     useAppStore.js
    lib/                       theme.js, dates.js, ids.js
    styles/                    tokens.css, index.css
```

## 5. Phase 0 features

- Application shell: desktop sidebar, top bar with page context, mobile slide-in
  navigation drawer (accessible modal dialog), main content area.
- Routes: `/`, `/learning`, `/learning/:planId`, `/roadmaps`,
  `/roadmaps/:roadmapId`, `/tasks`, `/projects`, `/projects/:projectId`,
  `/progress`, `/achievements`, `/settings`, and `*` not found. Honest placeholder
  content only; no fake search, notification or profile controls; no invented
  statistics.
- Theme system: Light, Dark, System (default), live System updates, manual
  override, `data-theme` and `color-scheme` on `<html>`, pre-paint script reading
  only `skilltrack:theme` inside try/catch, reduced-motion respected.
- Storage foundation: Zod schema (source of truth), defaults, migration mechanism,
  `findDanglingReferences`, adapter with the five storage situations, `skilltrack:v1`
  envelope and `skilltrack:theme` mirror written only after a successful main save.
- Zustand store created via `createAppStore(adapter)`, explicit subscription save
  plus page-close save, minimal UI state, no `persist` middleware.
- Unit tests (Vitest, fake storage, no DOM library) and Playwright tests.
- Full captures in `captures/phase-0/` and the two-image review set in
  `screenshots/`.

## 6. Decisions recorded

- Review page for the two-image Gemini set: `/settings` at the default theme
  (System), as the Phase 0 page showing the theme settings; captured with
  `shoot.mjs` at 1440px and 390px.
- Recharts is deferred until Phase 4 (no unused dependency in Phase 0).
- `.gitignore` was created from the official Vite template because none existed.
- `@types/react` and `@types/react-dom` come from the official Vite template for
  editor hints only; no TypeScript is used.
- Vitest uses the `node` environment; the storage adapter receives a storage getter
  so no jsdom or component-testing library is needed.
- Default settings values: `weeklyGoal.target = 5` (one learning task per
  weekday), `reminders.enabled = true`, `theme = 'system'`, empty profile name,
  `learningPreferences = {}` (reserved). These are defaults only; no weekly goal
  or reminder UI is built in Phase 0.
- Theme review inputs: `/settings` in the default System theme (resolves to
  Light in headless Chromium), captured with the global `shoot.mjs` into
  `screenshots/`.

## 7. Test plan

- Vitest: schema valid/invalid including task/resource link hierarchy; first launch
  and valid saved data; corrupted JSON and invalid envelope; migration before
  current-schema validation; newer-version preservation and paused saving;
  unavailable storage including a throwing `getStorage` with no backup and no
  later writes; save failure and recovery; failed backup without overwriting;
  theme mirror rules; `findDanglingReferences`; theme resolution; date helpers;
  store newer-version protection including page-close save.
- Playwright: all routes and navigation; 1440px and 390px layouts; no horizontal
  overflow; theme persistence after reload; System follows emulated device
  preference including a live change; pre-paint `data-theme`; mobile drawer
  keyboard/focus trap/inert/Escape/backdrop/link close/focus restoration;
  corrupted, unavailable and newer-version storage states; newer-version data
  byte-for-byte unchanged; no console errors.
- Final checks: lint, unit tests, e2e tests, production build, captures.

## 8. Design and review status

- **Gemini design:** ran. Command:
  `node C:\Users\ADMIN\.claude\workflow\bin\agy-run.mjs design --plan PLAN.md --out DESIGN.md --request "..."`
  Result: `DESIGN_OK`. `DESIGN.md` was produced by the global script with its
  `DESIGN generated by agy` stamp and was not edited by Claude Code.
- **Gemini review:** round 1 of 3. Review page: `/settings` in the default
  System theme (resolved to Light in headless Chromium). Before the review,
  `screenshots/` contained only the freshly captured `desktop.png` (1440px) and
  `mobile.png` (390px) from `shoot.mjs`. Command:
  `node C:\Users\ADMIN\.claude\workflow\bin\agy-run.mjs review --design DESIGN.md --shots screenshots --out REVIEW.md --round 1 --max 3`
  Result: `APPROVED`. A new `REVIEW.md` was produced with the
  `REVIEWED_BY: agy` stamp, `round=1/3`, `verdict=APPROVED`. Claude Code did not
  edit it.
- **Review coverage limit:** the Gemini review covered only those two images of
  `/settings` in Light. It is not approval of the Dark theme, the mobile drawer,
  other pages, keyboard behaviour or storage states; those are covered by
  `captures/phase-0/` and the Playwright tests.

### Review-round record

| Round | Command / inputs | Result | New `REVIEW.md` produced? | Notes |
| --- | --- | --- | --- | --- |
| 1 | `review --design DESIGN.md --shots screenshots --out REVIEW.md --round 1 --max 3`; `screenshots/desktop.png`, `screenshots/mobile.png` (`/settings`, default theme) | `APPROVED` | Yes, with `REVIEWED_BY: agy` stamp and `verdict=APPROVED` | No corrections requested. Review stopped after round 1. |

## 9. Deviations from DESIGN.md

None. The implementation follows `DESIGN.md` (tokens, typography, shell
dimensions, placeholder pattern, settings theme selector, storage notices,
mobile drawer and focus styles). Minor implementation choices that do not change
the visual spec:

- The storage-notice container is wrapped in the same `1184px` max-width column
  with `32px` desktop padding as the main content, so the notice aligns with the
  page header while keeping the designed `1120px` inner width and `24px` top
  margin.
- `PlaceholderCard` uses the `16px` mobile h2 size from the typography table on
  small screens and `18px` on desktop, matching DESIGN.md sections 2.5 and 5.
- The review page was interpreted as the `/settings` route in the default
  theme, as recorded in section 6.

## 10. Outstanding items and known limitations

- Phase 1 has not started and must wait for the owner's explicit approval of
  Phase 0.
- Gemini's visual review was limited to the two `/settings` images (1440px and
  390px, default Light theme). Dark theme, other routes, the mobile drawer and
  storage warnings were checked by Claude Code through `captures/phase-0/` and
  Playwright tests, not by Gemini.
- Recharts remains approved but uninstalled until Phase 4 needs charts.
- Default settings values chosen in Phase 0: `weeklyGoal.target = 5` (one
  learning task per weekday) and `reminders.enabled = true`. These can be
  changed by the owner before Phase 4 if preferred.

## 11. Phase 0 checklist

- [x] Read all product, design, technical and phase documents; confirm stack and
  architecture rules.
- [x] Preflight inspection of the folder, Git, tool versions and global workflow
  scripts (read-only).
- [x] Scaffold the official Vite React JavaScript template safely without
  overwriting existing files; preserve and extend `README.md`.
- [x] Install only approved dependencies and record actual versions.
- [x] Check `agy usage` (84% remaining) before design.
- [x] Write `PLAN.md` with full `DESIGN_BRIEF.md` text and Phase 0 design task.
- [x] Run Gemini design (`DESIGN_OK`); do not edit `DESIGN.md`.
- [x] Create `src/styles/tokens.css` and `src/styles/index.css` from
  `DESIGN.md`; configure Tailwind v4 Vite plugin.
- [x] Build the storage layer: `schema.js`, `defaults.js`, `migrations.js`,
  `integrity.js`, `adapter.js` with the five storage situations and theme mirror.
- [x] Build the initial Zustand store through `createAppStore(adapter)` with
  explicit subscription save and `pagehide` save.
- [x] Implement Light/Dark/System themes, live System updates, `data-theme`,
  `color-scheme`, reduced motion and the pre-paint script in `index.html`.
- [x] Build the shell: desktop sidebar, top bar, accessible mobile drawer,
  storage notices, main content and honest placeholder routes.
- [x] Add Vitest unit tests (59 tests, 6 files).
- [x] Add Playwright tests (50 tests) for routes, layouts, overflow, themes,
  pre-paint theme, drawer accessibility and storage states.
- [x] Capture all routes at 1440px and 390px in Light and Dark into
  `captures/phase-0/` (48 images).
- [x] Prepare the two-image review set in `screenshots/` and run Gemini review
  round 1 (`APPROVED`).
- [x] Update `README.md`, `PLAN.md` and `docs/LEARNING_NOTES.md`.
- [ ] Owner review and approval of Phase 0 (required before Phase 1).

## 12. Commands and results (Phase 0)

| Command | Result |
| --- | --- |
| `npm test` | 6 test files, 59 tests passed |
| `npm run lint` | Passed, no errors or warnings |
| `npm run build` | Passed (Vite 8.4.6 production build) |
| `npm run test:e2e` | 50 Playwright tests passed |
| `npm run capture` | 48 PNG captures written to `captures/phase-0/` |
| `shoot.mjs http://localhost:5173/settings screenshots` | `screenshots/desktop.png` and `screenshots/mobile.png` saved |
| `agy-run.mjs design ...` | `RESULT: DESIGN_OK`, `DESIGN.md` written |
| `agy-run.mjs review ... --round 1 --max 3` | `RESULT: APPROVED`, `REVIEW.md` written |

---

## 11. Product context (for design)

SkillTrack is a personal learning and project management platform. Tagline:
"Learn with direction. Grow with purpose." It helps people decide what to learn,
know what to do next and see their progress. Target users: students, developers,
designers, entrepreneurs, self-taught learners and professionals. The MVP is a
frontend-only web app with persistent localStorage data, responsive layouts and
Light, Dark and System themes. The interface must look like a credible,
production-quality SaaS product used daily — clear, focused, professional and
calm, not decorative.

Main modules (final product): Dashboard, My Learning, Explore Roadmaps, Learning
Details, My Tasks, My Projects, Progress, Achievements, Profile and Settings.

Phase 0 builds only the shell and foundation: the sidebar, top bar, mobile drawer,
placeholder pages for every route, theme selection in Settings, and storage
warning notices. Design the shell, tokens and shared visual language now so later
phases can reuse them.

## 12. Design requirements (full text of DESIGN_BRIEF.md)

# SkillTrack --- UI/UX Design Brief

## 1. Design Objective

Create a modern, polished and professional SaaS-style application that
makes learning and personal development feel organised and manageable.

The interface should communicate: - Clarity. - Progress. - Focus. -
Productivity. - Professionalism. - Simplicity.

SkillTrack should look like a credible product that could be used daily
by students, developers and professionals.

## 2. Overall Visual Direction

Use a modern productivity-dashboard aesthetic.

The interface should feature: - Clean layouts. - Clear visual
hierarchy. - Consistent spacing. - Well-designed cards. - Subtle borders
and shadows. - Readable typography. - Balanced use of colour. -
Carefully designed empty states. - Smooth but restrained interactions.

Avoid: - Excessive gradients. - Excessive glassmorphism. - Too many
decorative elements. - Overcrowded dashboards. - Unnecessary
animations. - Childish gamification. - Inconsistent component styles.

The interface should prioritise usability over decoration.

## 3. Colour System

Develop a consistent colour system that supports Light and Dark themes.

A possible starting direction is:

### Primary colour

Use a professional indigo or blue-violet accent to communicate focus,
progress and technology.

### Supporting colours

-   Green for completed activities and positive progress.
-   Amber for warnings and upcoming deadlines.
-   Red for errors and overdue items.
-   Neutral greys for backgrounds, borders and secondary text.

These colours should be used consistently and should not overwhelm the
interface.

Define colours using reusable CSS variables or design tokens.

Do not scatter arbitrary colour values throughout components.

## 4. Typography

Use a modern, highly readable sans-serif typeface.

Typography should establish a clear hierarchy between: - Page titles. -
Section headings. - Card titles. - Body text. - Descriptions. -
Labels. - Supporting information.

Use consistent font sizes, weights and line heights.

Avoid excessively small text, especially on mobile screens.

## 5. Application Layout

### Main desktop layout

Use a dashboard-style application structure.

The main layout should contain:

**Sidebar** - SkillTrack logo and name. - Dashboard. - My Learning. -
Explore Roadmaps. - My Tasks. - My Projects. - Progress. -
Achievements. - Profile and Settings.

**Main content area** - Page heading. - Relevant actions. - Main page
content. - Cards, lists, charts or tables where appropriate.

**Top navigation area**

May contain: - Page context or breadcrumb. - Search, where useful. -
Notification indicator. - User profile menu. - Theme-related access
where appropriate.

The layout should remain consistent across the application.

### Mobile layout

The desktop sidebar should not simply be squeezed onto mobile.

Use an appropriate mobile navigation pattern, such as a collapsible
navigation drawer or compact bottom navigation.

Ensure that the primary actions remain easy to access.

## 6. Dashboard Design

The dashboard should provide a useful summary without overwhelming the
user.

Suggested content order: 1. Welcome section. 2. Key learning statistics.
3. Active learning plans. 4. Upcoming tasks. 5. Project overview. 6.
Weekly learning goal. 7. Recent activity.

Use cards and progress indicators where they improve understanding.

Every statistic must be derived from actual application data.

## 7. Learning Plan Design

Learning plans should be easy to browse and understand.

Each plan card may show: - Plan title. - Short description. -
Category. - Progress percentage. - Completion indicator. - Number of
skills. - Optional target date.

The plan details page should clearly distinguish completed, active and
upcoming learning activities.

Use expandable sections for detailed topics and tasks.

## 8. Roadmap Design

Roadmaps should communicate a clear learning journey.

Each roadmap should show: - Title. - Description. - Difficulty. -
Estimated duration, when defined. - Skills or stages. - A clear preview
action. - An action to add the roadmap to My Learning.

Use visual stage indicators where useful.

Do not make roadmaps unnecessarily complicated.

## 9. Task Design

Tasks should be easy to scan and manage.

Use clear visual distinctions for: - Pending tasks. - Completed tasks. -
Upcoming deadlines. - Overdue tasks. - High-priority tasks.

Provide useful filtering and sorting controls.

Task creation and editing should use simple, accessible forms.

## 10. Project Design

Projects should be presented in a clean card or list layout.

Each project should communicate: - Project name. - Description. -
Status. - Progress. - Relevant dates. - Technologies used.

Project details should organise milestones, tasks and links into clear
sections.

Do not overload the project overview with every detail.

## 11. Progress and Achievement Design

Use charts, progress bars and achievement cards to communicate real
progress.

Charts should have: - Clear labels. - Understandable scales. -
Meaningful data. - Responsive dimensions. - Accessible supporting text.

Achievement elements should be subtle and professional.

## 12. Light, Dark and System Themes

Theme support is a core design requirement, not a decorative
afterthought.

Implement three modes:

### Light

Use light backgrounds, readable dark text and appropriate borders.

### Dark

Use dark neutral backgrounds, readable light text and carefully selected
accent colours.

### System

Follow the operating system or browser's preferred colour scheme.

System should be the default for new users.

### Behaviour

-   Detect the system preference.
-   React to system preference changes when System mode is active.
-   Preserve manually selected Light or Dark mode.
-   Persist the user's selection.
-   Apply the selected theme across every page and component.
-   Ensure charts, forms, modals, menus and notifications support both
    themes.
-   Avoid a visible flash of the wrong theme during initial page
    loading.

Use centralised theme tokens rather than implementing themes separately
in every component.

## 13. Responsive Design

The application must work well across: - Large desktop screens. -
Standard laptop screens. - Tablets. - Mobile phones.

Test at a minimum of: - Desktop: 1440px viewport width. - Mobile: 390px
viewport width.

### Responsive requirements

-   No horizontal overflow.
-   No clipped content.
-   Navigation must remain usable.
-   Cards should adapt to available width.
-   Forms should remain accessible.
-   Tables should have an appropriate mobile presentation.
-   Buttons and interactive controls should be comfortable to use.
-   Text should remain readable.

Do not treat responsive design as a final cosmetic task. Consider it
throughout development.

## 14. Components and Consistency

Build reusable components where appropriate.

Potential shared components include: - Sidebar. - Top navigation. - Page
header. - Statistic card. - Learning plan card. - Roadmap card. -
Project card. - Task item. - Progress bar. - Status badge. - Modal. -
Form controls. - Empty state. - Confirmation dialog. - Toast or feedback
message.

Components should use consistent spacing, typography, colours and
interaction patterns.

Avoid creating separate versions of the same component without a clear
reason.

## 15. Accessibility and Interaction

The interface should support: - Clear keyboard focus. - Accessible form
labels. - Appropriate colour contrast. - Meaningful button labels. -
Clear validation messages. - Understandable status indicators. -
Appropriate confirmation before destructive actions.

Do not rely on colour alone to communicate status.

Animations should be restrained and should respect reduced-motion
preferences.

## 16. Design Review Requirements

Gemini should review the implemented interface using screenshots.

The visual review should check: 1. Visual hierarchy. 2. Alignment and
spacing. 3. Typography. 4. Colour consistency. 5. Component consistency.
6. Desktop layout. 7. Mobile layout. 8. Light theme. 9. Dark theme. 10.
Usability and accessibility concerns.

Review screenshots at 1440px and 390px.

When issues are found, provide specific, actionable corrections rather
than vague opinions.

The implementation should go through the agreed review and correction
process, with a maximum of three correction rounds for each review
cycle.

## 17. Final Design Standard

SkillTrack should feel like a cohesive, production-quality SaaS product.

Every screen should appear to belong to the same application.

The design must support the actual functionality and should never use
attractive but misleading placeholder interactions.

## 13. Phase 0 design task (for Gemini)

Produce a complete `DESIGN.md` specification for the SkillTrack foundation that
a developer can implement exactly. It must cover the whole application's visual
system (so later phases stay consistent) and the Phase 0 shell in detail. Be
specific with numbers, hex codes, pixel values, font sizes, weights and spacing.

Include:

1. **Overall look and tone** for a modern, professional productivity SaaS app.
2. **Central design tokens** — role-based CSS variables for Light and Dark:
   `bg`, `surface`, `surface-muted`, `border`, `fg`, `fg-muted`, `primary`,
   `primary-fg`, `success`, `warning`, `danger` (plus any justified supporting
   roles, typography, spacing, radius and shadow tokens), with exact hex values
   for Light and Dark, hover/active/subtle variants, and contrast notes.
3. **Typography** — font family stack (no external font download required),
   exact sizes, weights and line heights for page titles, section headings, card
   titles, body, descriptions, labels and supporting text on desktop and mobile.
4. **Spacing scale, radii, shadows and container widths.**
5. **Application shell** — desktop (1440px): sidebar width, logo/wordmark, nav
   item styles (default, hover, active, focus), top bar height and contents
   (page context only — no fake search, notification or profile controls), main
   content padding and max width. Mobile (390px): top bar with menu button and
   page title, slide-in drawer width and overlay, nav item styles, close button,
   focus states. State that the drawer is a modal dialog.
6. **Placeholder page pattern** — consistent page header and honest placeholder
   card/empty-state style for the Phase 0 routes: Dashboard, My Learning,
   Learning Details, Explore Roadmaps, Roadmap preview, My Tasks, My Projects,
   Project page, Progress, Achievements, Profile and Settings, Not found. No
   invented statistics or fake controls.
7. **Profile and Settings page** — theme preference control for Light, Dark and
   System (segmented control or radio cards), selected/focus states, helper text
   explaining System follows the device.
8. **Storage notice styles** — persistent warning banner for newer-version data
   and unavailable storage, and recovery notice for corrupted data (with icon,
   text hierarchy and dismiss/action rules if any).
9. **Shared component styles** — buttons (primary, secondary, ghost; hover,
   active, disabled, focus-visible), cards, form controls, badges/status pills,
   empty states, links.
10. **Icon guidance** — lucide-react usage, sizes and stroke.
11. **Accessibility notes** — focus ring style, contrast targets, reduced-motion
    behaviour, keyboard behaviour for the drawer.
12. **Mobile behaviour (390px)** for every section, including the navigation and
    no horizontal overflow.
13. **Theme behaviour** — how Light, Dark and System look, and that `data-theme`
    drives tokens with no flash of wrong theme.

Do not write application code. Do not create or edit any files other than the
specification content Gemini returns.
