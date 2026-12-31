# SkillTrack — Phase 5 Plan (Hardening)

> **Phase 5 status: OWNER APPROVED / COMPLETE (approved 2026-12-31). Priority 1
> is officially STABLE as authorized by the approved project roadmap.**
> Phase 5 instructions Revision 3 was explicitly approved by the owner on
> 2026-12-31. This section is the Phase 5 record; the Phase 4, Phase 3, Phase 2,
> Phase 1 and Phase 0 records below are preserved as written. Gemini design is
> skipped by owner (P5-D8); Gemini review is kept (P5-D9), two submissions per
> round, max three rounds; both latest submissions are APPROVED.

## P5.1 Preflight findings (2026-12-31)

- Repository: `main` at commit `6ca2738` ("commit phase 4", matching `origin/main`);
  only `docs/planning/PHASE_5_INSTRUCTIONS.md` (Revision 3, owner approved) untracked.
  Protected planning docs and CLAUDE files unchanged.
- Baseline before edits: `npm run lint` clean; `npm test` 29 files / 240 tests
  passed; `npm run build` passed (Vite 8.4.6; known >500 kB chunk warning from
  Recharts static bundle — separate follow-up, P5-D7).
- Baseline Playwright: 108 tests attempted with `npm run test:e2e`; 107 passed and
  1 Phase 3 test (`projects.spec.js` "no project filter on /tasks") timed out
  waiting for "New Project" under full-suite load; the same test passed when
  rerun alone (11.4s). Recorded as a possible flake/load-timeout to observe during
  Phase 5 regression testing; no test expectation was changed.
- Gemini quota: `agy usage` reports 82% weekly limit remaining (above 10% stop).
  Gemini design will be skipped by owner (P5-D8); Gemini review kept (P5-D9).
- Port 5173 was free for the Playwright baseline and a SkillTrack dev server used
  for the read-only audit; stopped after audit (no dev server left running).
- No dependency or lockfile change planned; `npm audit fix` not run; `minimatch`
  advisory and Vite chunk warning remain separate maintenance follow-ups (P5-D7).

## P5.2 Hardening audit — read-only findings (2026-12-31)

> **Historical snapshot:** this section records the pre-fix audit and initial proposal wording as written before owner decisions and implementation. Resolutions and implemented fixes are recorded in sections E–F, review results in P5.3, and final status in the header above. Phrases such as "No source/test/config change has been made yet", "Owner approval required", "Candidate...", or "proposal below" describe this historical audit state and are not current status.

Audit method (manual + existing Playwright, no new dependency): inspected all
routes/components/tests; ran a read-only browser audit at 1440×900 and 390×844
in Light and Dark on all routes with empty and long/populated seed data, checking
horizontal overflow, mobile target sizes, unnamed/duplicate accessible names,
console/page errors; computed key token contrast ratios (WCAG 2.1 AA) per P5-D4.
This P5.2 section is the historical pre-fix audit snapshot; implemented fixes and owner decisions are in sections E–F.

### A. Fixed/confirmed findings (defects violating already-approved decisions; P5-D1 fix authority — historical audit snapshot; resolutions in section F)

| ID | Severity | Area/route/file | Finding & evidence | Planned fix |
| --- | --- | --- | --- | --- |
| P5-A1 | High (a11y/contrast) | Dark theme tokens — `src/styles/tokens.css` | Computed WCAG 2.1 AA contrast in dark theme: `--primary #6366F1` on `--surface #111827` = 3.97:1 and on `--primary-subtle #1E1B4B` = 3.58:1; `--primary #6366F1` behind white text `--primary-fg` = 4.47:1 (below 4.5:1); `--danger #EF4444` on `--danger-subtle #450A0A` = 4.29:1. These pairs are used for text/links/status badges (e.g. `text-primary`, primary buttons, `StatusBadge` primary/danger, focus outlines). DESIGN_BRIEF requires appropriate contrast in both themes; P5-D4 says propose the smallest token change with Light/Dark values to the owner before editing tokens. | **Owner approval required (P5-D4):** dark-theme token updates only (Light theme pairs pass: primary/surface 6.29, primary-fg/primary 6.29, danger-subtle 5.30, success 4.57, warning 4.51; dark fg/muted/success/warning pairs pass). Candidate dark `--primary: #818CF8` (was #6366F1): contrast on surface 5.95, on `--primary-subtle` 5.36, on bg 6.42; paired candidate `--primary-fg: #0B0F19` gives 6.42 on #818CF8 (alternatively keep #6366F1 button with `--primary-fg`? Check exact approved pair). Candidate dark `--danger: #F87171` on `--danger-subtle` 5.84 and surface 6.41. No token changed yet; wait for owner-approved exact values. |
| P5-A2 | Medium (a11y/touch) | Mobile links/buttons at 390px — several pages | Read-only mobile audit at 390px found interactive targets below 40px height: `Back to My Learning` 20px high (LearningDetails), `Back to Explore Roadmaps` 20px high (RoadmapPreview), `Back to My Projects` 36px high (ProjectPage), task title button 22px high (TaskCard), checkbox input box 20×20 inside its 40px label wrapper (visual box smaller; touch label is 40px), ProjectCard footer Repo/Live links 32px high, Plan progress/project progress links 20px high (ProgressPage), Recommended "Open Resource" link 20px high. Existing approved DESIGN_BRIEF section 13 requires comfortable touch targets at mobile; Phase 5 accessibility pass includes targets. | Add mobile-safe min-height/padding classes to the small text links/buttons (min-h-10 inline-flex items-center; project card links min-h-10 on mobile) without changing visual design/desktop sizes; add Playwright touch-target audit tests. Confirm checkbox 20px input inside 40px label is acceptable (touch target is the label) — if owner wants larger visible box, ask. |
| P5-A3 | Medium (a11y/names) | Duplicate accessible names: ThemeToggle, Roadmaps "Add to My Learning"/Preview, Dashboard "View all", Project/MyLearning/Projects "Back" links | Audit found duplicate accessible names: ThemeToggle renders both desktop and mobile buttons with same `aria-label="Switch to dark/light theme"` (one hidden by CSS but still in DOM/accessibility tree); Dashboard has 3 "View all" links (active plans, upcoming tasks, project overview); Roadmaps has 3 "Preview" links and 3 "Add to My Learning" buttons without roadmap-specific names; some pages have two "Back" links (ProjectPage invalid state + header, etc.) and duplicate buttons for navigation vs card actions. Screen-reader users cannot distinguish destinations. | Give each link/button a distinct accessible name (e.g. `Preview Frontend Development`, `Add Frontend Development to My Learning`, `View all active learning plans`, `View all upcoming tasks`, `View all projects`; hide the inactive ThemeToggle button from the accessibility tree with `aria-hidden`/`hidden` or `tabIndex=-1` responsive rendering as appropriate; distinguish duplicate Back links by context or remove redundant one only if it is a pure duplicate). Keep visible text unchanged where possible via `aria-label`. |
| P5-A4 | Medium (a11y/announcement) | Toast live region — `src/components/Toast.jsx` | Toast returns null when no toast and mounts a new `role="status" aria-live="polite"` element only after message appears; many screen readers do not announce newly inserted live regions reliably, and multiple page toasts can be ambiguous. StorageNotice `role="status"` similarly mounts on state. Approved DESIGN_BRIEF section 15 requires understandable status indicators/feedback; Phase 5 accessibility pass includes accessible announcements. | Render a persistent visually hidden/consistent live region (or keep role=status container mounted) so toast/status messages are announced; preserve exact visible markup/copy and existing tests. No new dependency. |
| P5-A5 | Medium (a11y/labels) | SkillCard topic action row — `src/features/learning/SkillCard.jsx` | Topic action buttons are hidden on desktop with `opacity-0 group-hover:opacity-100 group-focus-within:opacity-100`; they remain keyboard focusable (good focus-within reveal) but hidden controls with opacity 0 can still be read/focused and are invisible until focus; at mobile always visible. Verify keyboard/AT behavior and ensure focus reveals/does not leave invisible tab stops. Also `Topic`/skill action buttons are small icon buttons (xs 40x40 mobile, 28x28 desktop — desktop target size below 40 but desktop pointer target guideline is less strict; check approved DESIGN.md sizes). | Keep existing desktop hover/focus reveal; ensure buttons remain reachable via keyboard/focus-within (already) and add regression test; do not change visual design unless owner approves. Maybe record as accepted verified behavior if keyboard works. |
| P5-A6 | Low/Medium (structure/a11y) | Missing main/skip link and heading/landmark check — `src/app/layout/AppShell.jsx`, pages | AppShell has `<main>` and sidebar/topbar landmarks but no skip-to-main link (none found). Keyboard users must tab through full sidebar on every page (7–9 links + theme toggle) to reach content. Approved DESIGN_BRIEF section 15 requires keyboard/focus accessibility; Phase 5 accessibility pass. | Decide whether adding a visually-hidden-until-focused "Skip to main content" link is a P5-D1 defect fix (small accessibility fix, no visual redesign) or new UI requiring approval. **Proposed:** add accessible skip link (screen-reader/keyboard only, appears on focus, existing token styling) as accessibility fix; list as owner-confirm item if not clearly within P5-D1. |
| P5-A7 | Low (a11y/status) | Duplicate/contrast of status badges & icons | Verified statuses use text+icons (StatusBadge) and not colour alone; error text paired with AlertCircle in FormField; storage notice icon+text; goal status text+icon. Contrast check found dark primary/danger issues (P5-A1). No colour-only finding beyond token contrast. | Covered by P5-A1 token decision; no separate code change. |
| P5-A8 | Low (edge/UI) | Invalid/empty states + console errors | Read-only audit across all routes (empty and long data, Light/Dark, 1440/390) showed **no horizontal overflow and no console/page errors** on current routes/states; existing invalid-ID states (learning/project/roadmap/not-found) display clear messages with back links; empty states exist for tasks/projects/dashboard/progress/settings; forms show inline validation per existing tests. No new empty/error defect confirmed beyond P5-A2/A3/A4/A5/A6. | Add regression tests for invalid/empty/edge data and long content; no code change unless new finding during test implementation. |
| P5-A9 | Medium (a11y/interaction) | Checkbox visible/touch target — `src/components/Checkbox.jsx` | Checkbox input is 20×20 (md) / 18×18 (sm) inside a 40×40 label; touch target meets 40px via label, but the focus outline is on the 20px input only (visible but small) and small checkbox may be hard to tap; DESIGN_BRIEF asks comfortable controls/clear focus. | Verify via keyboard/focus test; consider keeping label wrapper 40px and visible box 20px (existing approved look) while ensuring focus-visible outline visible. Do not enlarge visual checkbox without owner approval; record as verified/acceptable. |
| P5-A10 | Low (a11y/names) | Card stretched link + icon buttons | PlanCard/ProjectCard title link uses `after:absolute inset-0` stretched overlay; accessible name is title; Edit/Delete icon buttons have distinct aria-labels; card hover/focus works. Active "View all" duplicate names covered P5-A3. Topic/skill controls labelled. No unlabeled controls found at empty state; with populated data check similarly. | Verify populated card accessibility in Playwright (names/focus/links); fix only confirmed issues. |

### B. Accepted limitations / out-of-scope (P5-D6 / P5-D7, do not change)

- Existing approved deviations remain accepted: no top-bar notification/profile/search controls; no Phase 3 mobile top-bar brand; project Edit/Delete shared sm heights; existing approved token names/layout; chart animation disabled unconditionally; target-0 `1 completed learning tasks this week` wording; Achievements placeholder copy only.
- `minimatch@11.0.22` GHSA-p9q2-3w37-w9wr moderate dev-only advisory (patched 11.0.25 available) and Vite >500 kB chunk warning remain documented separate maintenance follow-ups; no dependency/lockfile/bundle changes in Phase 5 (P5-D7).
- No global error boundary/new error UI (P5-D5); the skip-link item P5-A6 was approved by the owner as an in-scope P5-D1 accessibility fix and implemented per sections E–F.
- Pre-existing status headers in protected `PHASE_1_INSTRUCTIONS.md`/`PHASE_2_INSTRUCTIONS.md` show older draft statuses; do not edit protected files without owner approval.

### C. Proposed Gemini review pages after audit (P5-D9 — resolved: owner approved A `/learning/:planId`, B `/progress`; review completed per P5.3)

- Highest-issue pages from audit: **A = `/learning/:planId` Learning Details** (mobile back/Open Resource target issues, topic action hover/focus behavior, checkbox target, densest page: skills/topics/resources/recommended/Add Task/Resource flows, headings/sections) and **B = `/projects/:projectId` Project page** or **B = `/progress` Progress** (dark contrast/chart/plan-project progress mobile links; tokens affect all pages). Proposal: give the owner ranking/mobile link/contrast findings; recommend A = `/learning/:planId` (Learning Details) and B = `/progress` (Progress — chart + dark contrast + plan/project progress mobile links), both 1440/390 default System Light, real UI-created data. Owner confirmed A `/learning/:planId` and B `/progress` on 2026-12-31; review results are in P5.3.
- Note: contrast token changes (P5-A1) affect dark theme across pages; both review submissions use default System Light per Phase 2–4 review setup, so dark-theme token fix will be covered by `captures/phase-5/` and manual contrast evidence rather than Gemini Light screenshots.

### Verification results after Phase 5 fixes (2026-12-31)

- `npm run lint`: passed, no errors/warnings.
- `npm test`: 29 files, 240 unit tests passed (Phase 0–4 unchanged).
- `npm run build`: passed (Vite 8.4.6; known non-fatal chunk-size warning unchanged).
- `npm run test:e2e`: **114 tests passed** (108 Phase 0–4 including the earlier load-flaky Phase 3 test, plus 6 Phase 5 hardening tests).
- `node e2e/capture-phase5.mjs http://localhost:5173`: 48 PNG captures in `captures/phase-5/`.
- Review images per submission recorded in P5.3; `screenshots/` holds the latest Submission B pair (desktop.png, mobile.png).

### E. Owner decisions received and implemented (2026-12-31)

- **P5-A1 dark-theme contrast tokens — APPROVED exact values:** `--primary: #818CF8`, `--primary-fg: #0B0F19`, `--danger: #F87171`; light-theme tokens unchanged. Implemented in `src/styles/tokens.css` dark block only; `--primary-hover` set to `#A5B4FC` as the lighter companion hover value (existing design used a lighter hover token in dark; verified contrast 9.61 with dark primary-fg). Measured contrast after implementation: dark primary/surface 5.95, primary/primary-subtle 5.36, primary/bg 6.42, primary-fg/primary 6.42, primary-fg/primary-hover 9.61, danger/surface 6.41, danger/danger-subtle 5.84, danger/bg 6.92, fg/surface 16.96, fg-muted/surface 6.92, fg-muted/surface-muted 5.71, success/success-subtle 6.54, warning/warning-subtle 6.97; light primary/surface 6.29, primary-hover/primary-fg 7.90, danger/danger-subtle 5.30. All key pairs now meet WCAG AA 4.5:1 for normal text.
- **P5-A6 skip-to-main link — APPROVED as in-scope P5-D1 accessibility fix:** added `Skip to main content` link as first focusable element in `src/app/layout/AppShell.jsx`, visually hidden via sr-only until keyboard-focused (then visible fixed top-left using existing tokens), activating moves focus to `#main-content` (`<main id="main-content" tabIndex={-1}>`). Playwright test verifies hidden state, Tab focus visibility, Enter/click focus move, and next Tab stays in main.
- **P5-D9 Gemini review pages — APPROVED:** A = `/learning/:planId`, B = `/progress`; 1440/390, default System Light, real UI-created data, two submissions per round, max three rounds. No third submission.

### F. Implemented P5-D1 defect fixes (evidence)

| Finding | Files changed | Fix | Evidence |
| --- | --- | --- | --- |
| P5-A1 | `src/styles/tokens.css` | Dark `--primary #818CF8`, `--primary-fg #0B0F19`, `--danger #F87171`; companion hover `#A5B4FC`; light unchanged | Contrast ratios above; `e2e/phase5-hardening.spec.js` asserts computed dark tokens on /settings. |
| P5-A6 | `src/app/layout/AppShell.jsx` | Skip link + `main#main-content tabIndex=-1`; focus moves into main | `phase5-hardening.spec.js` skip-link test passes. |
| P5-A2 | `LearningDetailsPage.jsx`, `RoadmapPreviewPage.jsx`, `ProjectPage.jsx` (both Back links), `TaskCard.jsx` (title button), `ProjectCard.jsx` (Repo/Live links), `PlanProgressList.jsx`, `ProjectProgressList.jsx`, `RecommendedResources.jsx` | Mobile min-height 40px+ and inline-flex centering; desktop sizing preserved via `lg:` classes where appropriate | `phase5-hardening.spec.js` mobile target test checks all listed links/buttons >=40px at 390px; existing overflow/layout tests pass. |
| P5-A3 | `ActivePlansSection.jsx`, `UpcomingTasksSection.jsx`, `ProjectOverviewSection.jsx`, `RoadmapCard.jsx`, `ProjectPage.jsx` | Distinct aria-labels: "View all active learning plans", "View all upcoming tasks", "View all projects", "Preview <roadmap>", "Add to My Learning: <roadmap>", invalid-state Back link labelled "Back to My Projects list"; visible text unchanged. ThemeToggle: existing desktop and mobile instances are CSS-hidden by viewport; audit check confirms only one visible button in accessibility tree per viewport (no code change required; record as verified). | `phase5-hardening.spec.js` distinct-name test and existing roadmaps/navigation tests pass. |
| P5-A4 | `src/components/Toast.jsx` | Persistent `role="status" aria-live="polite"` container mounted even with no toast; inner toast markup unchanged | `phase5-hardening.spec.js` toast live-region test passes; existing toast text tests pass. |
| P5-A5/A9/A10 | — (verified) | Existing desktop hover/focus reveal for topic actions, 40px checkbox label wrapper, stretched plan/project card title links all verified acceptable; no visual design change approved or made | Populated-card/topic checks covered by existing and new tests; record as verified accepted behavior. |
| P5-A8 | — (regression tests added) | No empty/error/console defects found; added invalid-route/empty-route overflow+console checks and weekly-boundary regression in `phase5-hardening.spec.js` | `phase5-hardening.spec.js` 6 tests pass. |

## P5.3 Gemini review record (Phase 5 — owner-approved pages, design skipped by P5-D8)

- **Gemini design: skipped by owner (P5-D8).** No design command was run; existing Phase 4 DESIGN.md (Dashboard/Progress/Settings) remains the reference and was not edited.
- **Owner-approved review pages (P5-D9):** Submission A = `/learning/:planId` Learning Details; Submission B = `/progress` Progress. 1440/390, default System Light, real UI-created data; two submissions per round, max 3 rounds; capture substitution `e2e/review-capture-phase5.mjs` (`npm run capture:review:phase5 -- A|B`) clears old PNGs and writes only the two review files; setup matches `e2e/phase4-data.mjs` (roadmap plan, completed plan, completed skill, tasks/projects).

| Round | Submission | Page | Result | REVIEW.md stamp | Notes |
| --- | --- | --- | --- | --- | --- |
| 1 | A | `/learning/:planId` (Learning Details) | `CHANGES_REQUESTED` | Yes — `REVIEWED_BY: agy`, conversation `a4e30eb1-fb13-4a9d-b61e-f9eca47688eb`, `round=1/3`, `verdict=CHANGES` | Reviewer compared the Learning Details images against **Phase 4 DESIGN.md**, which specifies Dashboard `/`, Progress `/progress` and Settings `/settings` only (because P5-D8 skipped a Phase 5 design). It reported: (1) captured page is Learning Details, not the pages specified in DESIGN.md; (2) Dashboard sections missing; (3) Progress sections missing; (4) Settings weekly goal missing. This is a page/design-reference mismatch from skipping Gemini design, not an implementation defect: all four pages are implemented and tested (Phase 4 tests + Phase 5 captures). Items 1–4 were resolved by owner Option 3 (see overall Phase 5 review status below): correct the review context and rerun Submission A round 2 only. |
| 1 | B | `/progress` (Progress) | `APPROVED` | Yes — `REVIEWED_BY: agy`, conversation `2622a95b-b67d-4b68-aebb-23daa3fc0019`, `round=1/3`, `verdict=APPROVED` | No corrections requested; reviewer verified summary grid, weekly goal, Recharts chart and plan/project progress at 1440/390. |
| 2 | A | `/learning/:planId` (Learning Details) | `APPROVED` | Yes — `REVIEWED_BY: agy`, conversation `fed5adb4-8353-4b77-acb6-b78ddbb4e5bf`, `round=2/3`, `verdict=APPROVED` | Round 2 used the corrected Phase 5 review context `docs/planning/PHASE_5_REVIEW_CONTEXT.md` (instead of Phase 4 DESIGN.md) explaining that Phase 5 skips Gemini design and that Phase 4 DESIGN.md only covers Dashboard/Progress/Settings; reviewer assessed Learning Details against applicable Phase 1/2 requirements, Phase 5 hardening scope and approved visual system. No corrections requested; verified desktop/mobile layout, hierarchy/tokens, skills/topics, Resources empty state and Recommended Resources. |

**Overall Phase 5 review status: APPROVED** — both latest submissions are APPROVED with REVIEWED_BY: agy stamps: Submission A round 2 `/learning/:planId` (conversation `fed5adb4-8353-4b77-acb6-b78ddbb4e5bf`) and Submission B round 1 `/progress` (conversation `2622a95b-b67d-4b68-aebb-23daa3fc0019`). Round 1 Submission A `CHANGES_REQUESTED` was a review-reference mismatch: the review was run with Phase 4 DESIGN.md (Dashboard/Progress/Settings only) because Phase 5 skipped Gemini design (P5-D8). Owner approved Option 3: keep Submission A as `/learning/:planId`, keep Submission B approved and un-rerun, do not create a new design brief (P5-D8 remains), and correct the review context with `docs/planning/PHASE_5_REVIEW_CONTEXT.md` (applicable Phase 1/2 Learning Details requirements, Phase 5 Revision 3 hardening scope and approved visual system; explicitly noting Phase 4 DESIGN.md does not specify Learning Details). Round 2 Submission A was run with that context and returned APPROVED. `REVIEW.md` currently contains Submission A round 2 APPROVED; both verdicts recorded here.

**Review capture substitution (P5-D9):** `e2e/review-capture-phase5.mjs` (`npm run capture:review:phase5 -- A|B`) uses real UI-created data via `e2e/phase4-data.mjs`, clears old PNGs from `screenshots/` and writes only `desktop.png` and `mobile.png`. A = `/learning/:planId` with HTML & CSS Fundamentals expanded; B = `/progress`; both 1440×900 and 390×844 default System theme resolved to Light. Gemini design remains skipped by owner (P5-D8) and `DESIGN.md` was not edited; `docs/planning/PHASE_5_REVIEW_CONTEXT.md` is the corrective review reference for Submission A.

## P5.4 Owner approval and Priority 1 stability (2026-12-31)

- Owner approved Phase 5 on **2026-12-31** following the final handoff audit and documentation consistency cleanup.
- Phase 5 is **OWNER APPROVED / COMPLETE**.
- **Priority 1 is officially STABLE**, as authorized by the approved project roadmap (TECHNICAL_PLAN.md section 14: Priority 1 is declared stable only after Phase 5 passes and the owner approves).
- All Phase 0–5 implementation, decisions, test evidence (29 files / 240 unit tests; 114 Playwright tests; lint; production build with known Vite chunk warning), captures (`captures/phase-5/`, 48 PNGs) and review history (round 1 A mismatch, round 1 B APPROVED, round 2 A APPROVED using `PHASE_5_REVIEW_CONTEXT.md`) are preserved.
- Gemini design was skipped by owner (P5-D8); Gemini review overall APPROVED. Known limitations remain documented: development-only `minimatch` advisory and Vite chunk warning are separate maintenance follow-ups (P5-D7).
- No Priority 2 or Priority 3 feature has been started; a separate explicit owner decision is required before any Priority 2/3 work.
- No commit or push was performed as part of this approval; working tree changes remain uncommitted.

### G. Owned findings still open / notes

- **Gemini review context correction (owner Option 3):** `docs/planning/PHASE_5_REVIEW_CONTEXT.md` added as the review reference for Submission A round 2; it explains P5-D8 (no Phase 5 design), that Phase 4 `DESIGN.md` covers only Dashboard/Progress/Settings and not Learning Details, and lists applicable Phase 1/2 Learning Details requirements, Phase 5 Revision 3 hardening scope and approved visual system. `DESIGN.md` untouched. Round 2 A APPROVED; overall Phase 5 review APPROVED.

- No new owner decisions are currently required for the implemented fixes; if further audit finds a deliberate prior choice/wording/layout conflict, stop and ask.
- Gemini review has been run: A `/learning/:planId` round 2 APPROVED, B `/progress` round 1 APPROVED; overall Phase 5 review status APPROVED. Gemini design skipped by owner (P5-D8).
- P5-D7 follow-ups remain out of scope (minimatch advisory, Vite chunk warning); no dependency/lockfile change.
- Pre-existing documentation status inconsistency in protected PHASE_1/PHASE_2 instructions remains untouched.

### D. Owner decisions requested during the audit (P5-D1/4/6 — resolved; see section E)

Status: resolved 2026-12-31 — owner approved exact dark-theme tokens (P5-A1), skip-to-main as in-scope P5-D1 accessibility fix (P5-A6), and review pages A `/learning/:planId`, B `/progress` with Option 3 context correction (P5-D9). The original request text below is preserved for history; implemented resolution is recorded in section E and P5.3.

1. **Dark-theme token contrast values (P5-A1, P5-D4):** approve exact dark-theme token changes. Proposed candidates: `--primary: #818CF8` (from #6366F1) and `--primary-fg: #0B0F19` (or `#111827`) to keep white/ink contrast ≥4.5 on primary buttons, and `--danger: #F87171` (from #EF4444) for danger text/badges; recompute all pairs and include `--primary-hover`, focus outlines, chart bars/axes, buttons on hover. Alternative keep existing tokens and accept contrast limitation (not recommended if WCAG AA required). Cannot change tokens silently per P5-D4.
2. **Skip-to-main link (P5-A6):** confirm adding a keyboard-focus-visible skip link (no visual change otherwise) counts as a P5-D1 accessibility defect fix; otherwise leave as accepted limitation.

(Other P5-A2/A3/A4/A5/A8/A9/A10 are P5-D1-approved defect fixes within existing patterns and were implemented/reported without further owner decisions; no fix changed approved wording/layout/behavior beyond these.)


---

# SkillTrack — Phase 4 Plan (Dashboard and Progress)

> **Phase 4 status: OWNER APPROVED / COMPLETE (approved 2026-12-30).** This
> section is the Phase 4 record; the Phase 3, Phase 2, Phase 1 and Phase 0
> records below are preserved as written. Phase 4 instruction file:
> `docs/planning/PHASE_4_INSTRUCTIONS.md` (Revision 3, approved by the owner).
> Review round numbering for Phase 4 restarts at 1; two submissions per round
> (`/` Dashboard = A, `/progress` Progress = B), maximum three rounds overall.
> Both latest submissions were `APPROVED` in round 1. Phase 5 has not started
> and requires explicit owner approval of Phase 5 instructions and
> implementation authorization.

## P4.1 Goal

Implement Phase 4 — Dashboard and Progress on the approved Phase 0–3
foundation: real Dashboard (`/`) with welcome, overview cards, active plans,
upcoming tasks, project overview, weekly learning goal, recent activity and
quick actions; real Progress (`/progress`) with summary indicators, plan and
project progress, the Recharts weekly learning-activity chart and goal
completion indicator; editable weekly learning goal in Settings; Achievements
placeholder copy update only; tests, captures, two-submission Gemini review,
docs and handoff. No Phase 5/Priority 2/3 work.

## P4.2 Preflight findings (2026-12-30)

- Repository: `main` at commit `0cee8f9` ("commit updated Phase 3", matching
  `origin/main`), clean except the approved untracked
  `docs/planning/PHASE_4_INSTRUCTIONS.md` (Revision 3). Protected documents
  (`PRODUCT.md`, `FEATURES.md`, `DESIGN_BRIEF.md`, `TECHNICAL_PLAN.md`,
  `PHASE_0`–`PHASE_3` instructions, project `CLAUDE.md`) unchanged.
- Baseline before edits: `npm run lint` clean; `npm test` 25 files / 218 tests
  passed; `npm run build` passed; Playwright 95 tests passed (default config on
  port 5173; port 5173 was free at preflight).
- Gemini quota before design: `agy usage` reports 89% weekly limit remaining
  (above the 10% stop threshold).
- Recharts is not installed in `package.json`/`package-lock.json`; existing
  dependency convention is caret ranges in `package.json`, exact versions in
  `package-lock.json`, actual versions recorded in README.
- Global workflow scripts inspected read-only (`agy-run.mjs`, `shoot.mjs`).

## P4.3 Scope (approved P4-D1–P4-D13)

- Weekly-goal data support using existing `settings.weeklyGoal.target`: pure
  `updateWeeklyGoal` action, `weeklyGoalInputSchema` (whole numbers 0–99),
  store `setWeeklyGoal`; no schemaVersion/entity-shape change; target 0 means
  "no weekly target set"; no activity event.
- Local-date helper and weekly selectors: `getWeeklyLearningTasks`,
  `getWeeklyGoalProgress`, `getWeeklyActivity` using approved rule: completed
  learning tasks only, local `completedAt` date from the week's Monday through
  `todayString` inclusive (future-dated tasks after today excluded even inside
  the current week), project-only tasks excluded, plan/skill/topic and
  no-project tasks count, skill/topic completions never count; future days zero
  and activity total equals goal count; no rolling seven-day window.
- Install only `recharts` (current stable, existing npm/caret/lockfile/README
  convention) and use it only on Progress for the weekly learning-activity bar
  chart; accessible figure/summary/data alternative, ResponsiveContainer,
  existing tokens, Light/Dark, reduced motion; honest empty state when no
  completed weekly learning tasks.
- Real Dashboard (`/`): welcome (profile.name or fallback), four overview cards
  (Active learning plans, Pending tasks, Overdue tasks, Active projects status
  != completed), up to 4 active plans sorted updatedAt/createdAt desc, up to 5
  upcoming tasks via existing getUpcomingTasks/sortTasks (overdue not duplicated
  in list), up to 4 non-completed projects sorted updatedAt/createdAt desc,
  latest 5 recent activity entries newest first, weekly goal card
  (count/target, capped ProgressBar, Goal met state, target-0 state, link to
  Settings), quick actions New Plan/New Task/New Project opening shared modals,
  full TaskDetailsModal with existing task handlers/edit/delete per P4-D10.
- Real Progress (`/progress`): summary cards for completed plans, active plans,
  completed skills, lifetime/all completed tasks (including project-only tasks,
  deliberately distinct from weekly learning tasks), weekly goal completion
  indicator, Recharts weekly learning-activity chart, per-plan ProgressBar rows
  for all plans, per-project ProgressBar rows for all projects, honest empty
  states, no achievements/streaks/history.
- Settings weekly goal section between Theme and Profile placeholder: labelled
  numeric input 0–99, helper rule text (Monday–Sunday, completion no later than
  today, future-dated/project-only excluded, skills/topics not counted), inline
  validation, explicit Save button with toast, no auto-save, no profile editing.
- Achievements placeholder copy only: remove "weekly goals" reference; no
  achievement functionality.
- Unit/Playwright tests, `captures/phase-4/`, two-submission Gemini design/review
  (A `/` Dashboard, B `/progress` Progress; same round; max 3 rounds; per-
  submission verdicts recorded), README/PLAN/LEARNING_NOTES updates.

## P4.4 Not building in Phase 4

- Achievements functionality/cards/badges/streaks/goal history/historical
  charts; Achievements remains an honest placeholder (copy update only).
- Notifications/reminder preferences/reminder UI; edits to
  `settings.reminders.enabled`.
- Profile editing or profile-name settings form.
- Advanced analytics, custom date ranges, rolling seven-day windows,
  export/backup, cloud sync, auth/backend/database/deployment/payments.
- New dependencies beyond Recharts; further Recharts charts beyond the weekly
  learning-activity chart on Progress; Recharts on Dashboard/other routes.
- New schema fields/migrations/schemaVersion; new activity event types; new
  routes; changes to existing plan/skill/topic/task/resource/project CRUD or
  delete cascades; Phase 5 hardening work.

## P4.5 Design requirements (full text of DESIGN_BRIEF.md)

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


## P4.6 Phase 4 design task (for Gemini)

Extend the approved Phase 0–3 visual system (tokens in
`src/styles/tokens.css`, shared components and pages) to cover Phase 4 —
Dashboard, Progress, and the Settings weekly-goal section. Keep the existing
look: neutral slate surfaces, indigo primary, restrained semantic colours, 1px
borders, 12px card radius, existing fonts and spacing/typography conventions.
Do not redesign Phase 0–3 shell, shared modals or pages. Provide concrete,
numbered spec values (px, rem, weights, token names) for the following. All
P4-D1–P4-D13 decisions are settled and must be followed; no Achievements
functionality; Recharts only on Progress for the weekly learning-activity chart.

Existing tokens: `--bg`, `--surface`, `--surface-muted`, `--surface-elevated`,
`--border`, `--border-strong`, `--fg`, `--fg-muted`, `--primary`,
`--primary-hover`, `--primary-fg`, `--primary-subtle`, `--success`,
`--success-subtle`, `--warning`, `--warning-subtle`, `--danger`,
`--danger-subtle`, `--radius-sm/md/lg`, `--shadow-sm`, `--shadow-hover`.

Specify:

1. **Dashboard page (`/`) — desktop 1440px and mobile 390px layout**
   - Page context and Welcome section: keep a visible `h1` "Dashboard" (route/
     nav tests expect it) and a welcome message using `Welcome back, <name>`
     when `settings.profile.name` is non-empty or `Welcome to SkillTrack`
     otherwise; no profile editing control.
   - Quick actions "New Plan", "New Task", "New Project" (exact labels) opening
     the existing shared modals; placement in header/welcome/actions area,
     button hierarchy, responsive stacking (full-width mobile, 40px+ touch
     targets), accessible names/icons, no fake controls.
   - Four overview cards derived only from real data: Active learning plans
     (`plan.status === 'active'`), Pending tasks (`task.status === 'pending'`),
     Overdue tasks (`getOverdueTasks`), Active projects (`status !==
     'completed'`). Desktop/mobile grid, value typography, label treatment,
     semantic tone rules (e.g. overdue emphasis) and no colour-only meaning.
   - Suggested section order per DESIGN_BRIEF section 6: Welcome, key learning
     statistics/overview cards, active learning plans, upcoming tasks, project
     overview, weekly learning goal, recent activity (quick actions may sit in
     the header/welcome/quick-actions area). Show spacing, card/grid structure
     and responsive behavior for each section.
   - Active learning plans section: up to 4 active plans sorted by updatedAt
     desc then createdAt desc; card/row design showing title/category, status
     context, ProgressBar from `getPlanProgress` with honest "No skills yet"
     empty state, link to `/learning/:planId`; empty state with links to My
     Learning/Explore Roadmaps.
   - Upcoming tasks section: up to 5 pending tasks from `getUpcomingTasks`
     (today through today + 7 inclusive), sorted due-date ascending; row design
     showing title, due date/state (Overdue/Upcoming/neutral with text + icon),
     priority and learning/project context; clickable row/title opens the full
     shared `TaskDetailsModal` (Mark Complete/Pending, Edit, Delete as on
     `/tasks`); no overdue duplicates in the list; honest empty state linking
     `/tasks`.
   - Project overview section: up to 4 non-completed projects sorted
     updatedAt/createdAt desc; row/card design showing title, StatusBadge,
     ProgressBar from `getProjectProgress` (null -> "No tasks yet"), link to
     `/projects/:projectId`; empty state linking `/projects`.
   - Weekly learning goal card: count/target text
     `X of Y completed learning tasks this week`, ProgressBar with visual fill
     capped at 100% while showing the true count, "Goal met" text/icon when
     count >= target and target > 0, true count when over target, target 0 as
     "No weekly target set" with real completed count and no percentage/goal-
     completion claim, and link to `/settings`; no inline edit/streaks/history.
   - Recent activity section: latest 5 entries newest first by timestamp, all
     existing activity types with plain-text labels and readable timestamps;
     subtle icon/tone treatment if useful, honest empty state, no invented data.
   - Responsive layout at 1440px and 390px with no horizontal overflow; loading/
     empty data states.

2. **Progress page (`/progress`) — desktop 1440px and mobile 390px layout**
   - Page header/h1 "Progress" + subtitle context.
   - Summary indicators/cards for Completed plans (`plan.status ===
     'completed'`), Active plans (`plan.status === 'active'`), Completed skills
     (`skill.completed === true`), and Completed tasks (`task.status ===
     'completed'`, lifetime/all tasks including project-only tasks — clearly
     distinct from weekly learning tasks). Also a goal completion indicator
     presenting the approved weekly count/target and target-0 handling.
   - Weekly learning activity section: Recharts bar chart Monday–Sunday with
     the exact approved rule (local completion dates Monday–today inclusive,
     future-dated tasks excluded), future days zero, total equals weekly goal
     count, clear axis/units/labels, accessible supporting summary text and
     text/table/list alternative, custom accessible tooltip styled with tokens,
     ResponsiveContainer and explicit heights (suggest ~280px desktop / ~240px
     mobile, or design-specified within 1440/390 no-overflow constraints),
     existing token colours for Light/Dark, reduced motion, no hover-only data.
     Honest empty state when there are no completed weekly learning tasks for
     the current week (do not show an empty/fake chart).
   - Plan progress section: all plans with `getPlanProgress` via existing
     ProgressBar rows/cards (null -> "No skills yet"), empty state when no plans;
     not Recharts.
   - Project progress section: all projects with `getProjectProgress` via
     existing ProgressBar rows/cards (null -> "No tasks yet"), empty state when
     no projects; not Recharts.
   - No achievements/streaks/goal history/notifications/advanced analytics;
     smooth responsive layout at 1440/390.

3. **Settings weekly goal section (`/settings`) — desktop/mobile**
   - New "Weekly learning goal" section/card placed between the existing Theme
     section and Profile placeholder; keep Theme and Profile placeholder styling
     unchanged.
   - Labelled numeric input showing `settings.weeklyGoal.target`, helper text
     explaining approved rule (Monday–Sunday completed learning tasks only,
     completion date no later than today, future-dated and project-only tasks
     excluded; skills/topics do not count; no streaks/history), validation
     range 0–99 with inline error placement, explicit Save button (not
     auto-save), success toast behavior; target 0 presentation note; mobile
     390px layout and accessible labels/focus.

4. **Recharts integration and accessibility details**
   - Chart figure/section semantics, heading, accessible name/description,
     visible concise summary text + accessible text/table/list alternative,
     supplementary tooltips, keyboard/screen-reader behaviour, contrast,
     no colour-only data, no horizontal overflow/clipped labels at 1440/390.
   - Chart container heights, gridline/axis/tick/bar colours using existing
     tokens only for Light and Dark, tooltip style, empty-state box style.

5. **States, accessibility and mobile**
   - Dashboard/Progress/Settings empty states (no plans, no tasks/projects, no
     activity, no weekly data, target 0), focus rings, 40px+ mobile touch
     targets, external/route link accessible names, status not by colour alone,
     reduced motion, no horizontal overflow at 1440/390.

6. **Theme notes**
   - Light and Dark using existing tokens; only propose a new token if
     essential and provide both values.

Review page decision (P4-D12): two submissions per round — (A) `/` Dashboard
at 1440/390, (B) `/progress` Progress at 1440/390, default System theme
(Light-resolved), real UI-created data; same round number, maximum 3 rounds
overall; record each submission/verdict separately in PLAN.md; Settings weekly
goal covered by full captures/Playwright, not a third Gemini submission.

## P4.7 Decisions recorded (owner-approved)

All P4-D1–P4-D13 settled in Revision 2/3: weekly-goal rule including
Monday-through-today local completion and future-date exclusion; Recharts
package/version/accessibility/responsive/theme; Settings goal UI and 0–99/zero
semantics; Dashboard goal display/cards/welcome/sections/interactions; Progress
metrics (lifetime/all completed tasks vs learning-tasks-only weekly metrics)
and chart composition; Gemini review pages/submissions/capture substitution;
Achievements placeholder copy update only.

## P4.8 Design and review status (Phase 4)

- **Gemini design:** ran. Exact command:
  `node C:\Users\ADMIN\.claude\workflow\bin\agy-run.mjs design --plan PLAN.md --out DESIGN.md --request "Phase 4 — Dashboard and Progress only: ..."`
  Result: `RESULT: DESIGN_OK`; the global script wrote `DESIGN.md` (stamp:
  `DESIGN generated by agy | conversation=117781c8-bf5e-4171-a6a0-4a045691e2f1`).
  Claude Code did not edit `DESIGN.md`.
- **Gemini review (P4-D12):** two submissions per round, max 3 rounds, round
  numbering restarted at 1 for Phase 4. Latest results: Submission A round 1
  `APPROVED`; Submission B round 1 `APPROVED`. Overall Phase 4 review status:
  `APPROVED` (both latest submissions approved with the `REVIEWED_BY: agy`
  stamp).
- **Review coverage limit:** each submission reviewed only its two images
  (1440/390, default System theme resolved to Light). Dark theme, Settings
  weekly-goal interactions, modals, storage states and other pages were covered
  by `captures/phase-4/`, Playwright and unit tests, not by Gemini.

### Review-round record (Phase 4)

Two submissions per round: **A = `/` Dashboard**, **B = `/progress` Progress**.
Each submission used the global review command with
`screenshots/desktop.png` and `screenshots/mobile.png` after checking
`screenshots/` contained only those two files. Maximum 3 rounds overall.
`REVIEW.md` is overwritten by each submission, so each verdict/stamp is recorded
here.

| Round | Submission | Page | Result | New `REVIEW.md` produced with stamp? | Notes |
| --- | --- | --- | --- | --- | --- |
| 1 | A | `/` Dashboard (1440/390, default Light) | `APPROVED` | Yes — `REVIEWED_BY: agy`, `round=1/3`, `verdict=APPROVED`, conversation `14ae0b2b-38e4-4128-8b64-3f44505ead1e` | No corrections requested. |
| 1 | B | `/progress` Progress (1440/390, default Light) | `APPROVED` | Yes — `REVIEWED_BY: agy`, `round=1/3`, `verdict=APPROVED`, conversation `1022def9-8a2d-4f70-b8a1-b2ea2c6d6a77` | No corrections requested. |

Overall Phase 4 review status: both latest submissions (round 1 A and B) are
`APPROVED`. The latest `REVIEW.md` on disk is Submission B round 1 with the
`REVIEWED_BY: agy` stamp; Submission A round 1's verdict is recorded from the
actual printed `RESULT: APPROVED` and its stamp above.

**Review capture substitution (owner-approved P4-D12):**
`e2e/review-capture-phase4.mjs` (`npm run capture:review:phase4 -- A|B`) creates
real data through the UI using shared `e2e/phase4-data.mjs`, clears old `.png`
files from `screenshots/`, and writes exactly `screenshots/desktop.png` and
`screenshots/mobile.png`. Reproducible setup (content deterministic; IDs random):
1. Open `/roadmaps` and click **Add to My Learning** on **Frontend Development**.
2. On its Learning Details, mark **HTML & CSS Fundamentals** complete (one
   completed skill).
3. On `/learning`, create **Completed Foundations** (category Frontend) and
   open it; click **Mark Completed**.
4. On `/projects`, create **Portfolio Website** (description, start today−10,
   target today+20, status In Progress, technologies `React, Vite, Tailwind CSS,
   JavaScript`, repository `https://github.com/example/portfolio`, live
   `https://portfolio.example.com`) and **Learning Tracker API** (description,
   start today+2, status Planned, technologies `Node.js, Express, SQLite`,
   repository `https://github.com/example/learning-tracker-api`).
5. On `/tasks`, create via dialogs: *Build responsive header* (due today+1,
   high, plan Frontend Development, skill HTML & CSS Fundamentals, project
   Portfolio Website — pending upcoming), *Set up Vite and Tailwind* (due
   today−2, medium, plan, project — completed), *Implement project cards* (due
   today+3, medium, plan, skill React Basics, project — completed), *Write
   project README* (due today+2, low, project-only — pending), *Overdue cleanup*
   (due today−1, high, plan — pending overdue). Mark *Set up Vite and Tailwind*
   and *Implement project cards* complete. Weekly goal: 2 of 5 learning tasks
   (project-only pending excluded; completed skill excluded); lifetime
   completed tasks: 2; project progress: 50% (2 of 4 assigned tasks).
6. Submission A captures `/`; Submission B captures `/progress`. Both at
   1440×900 and 390×844, default System theme resolved to Light.

## P4.9 Deviations from DESIGN.md

- **Existing Phase 0–3 tokens kept.** DESIGN.md section 4 lists a few values
  differing from `src/styles/tokens.css` (for example Light `--success`
  `#16A34A` vs existing `#15803D`, Light `--danger` `#DC2626` vs existing
  `#B91C1C`); the project rule to reuse existing tokens with no raw colours/new
  tokens was followed, so the existing approved tokens are used unchanged.
- **Chart animation disabled for all users.** DESIGN.md asks for
  `isAnimationActive={false}` when `prefers-reduced-motion: reduce`; the chart
  uses `isAnimationActive={false}` unconditionally to keep the chart stable and
  restrained, which still respects reduced motion.
- **Minor text/pluralization:** zero-target weekly goal text follows the
  approved decision and shows `1 completed learning tasks this week` with the
  real count (design template wording); no functional deviation.
- **Review capture substitution** recorded in P4.8 (owner-approved P4-D12).
- **Achievements placeholder copy** updated per P4-D13 (remove "weekly goals"
  wording only; no achievement functionality).
- **Generated DESIGN.md** contains a short Gemini preamble line before the
  specification; the file is owned by the global script and was not edited by
  Claude Code.

## P4.10 Outstanding items and known limitations

- Phase 4 is OWNER APPROVED / COMPLETE (approved 2026-12-30). Phase 5 has not
  started and remains blocked until the owner explicitly approves Phase 5
  instructions and authorizes implementation.
- Build emits a Vite chunk-size warning (`Some chunks are larger than 500 kB
  after minification`) because Recharts is included in the Progress route's
  static bundle under the existing route configuration. Build still passes; no
  architecture/code-splitting change was made because that was outside approved
  Phase 4 scope.
- **Known limitation / separate maintenance follow-up — moderate development-only
  `minimatch` advisory:** `npm audit` reports **GHSA-p9q2-3w37-w9wr** for
  `minimatch@11.0.22` (moderate, CVSS 5.9, superlinear compile-time CPU DoS in
  `mergeRows` via repeated `#mergeKeys` recomputation; vulnerable range
  `>=11.0.0 <11.0.25`). It is a **transitive development-only** dependency via
  `eslint@10.17.0` and `@eslint/config-array@0.23.7`, which both require
  `minimatch@^11.0.5`; `npm audit --omit=dev` reports 0 production
  vulnerabilities. A compatible patched `minimatch@11.0.25` exists and fits
  those ranges. No dependency or lockfile change was made in Phase 4; handle
  this separately as a scoped maintenance update with explicit owner
  authorization (do not run automatic audit fixes as part of Phase 4).
- Gemini's Phase 4 review covered only two submissions at 1440/390 in the
  default Light-resolved theme; Dark theme, Settings weekly goal interactions,
  modals, charts' hover behaviour and storage states were checked by
  `captures/phase-4/`, Playwright and unit tests, not Gemini.
- Achievements remains an honest placeholder; only its copy was updated per
  P4-D13. No achievements functionality, notifications, streaks, goal history,
  advanced analytics or profile editing was built.

## P4.11 Phase 4 checklist

- [x] Preflight and baseline (218 unit, 95 e2e, lint, build) passed; quota 89%
- [x] Gemini design ran (`DESIGN_OK`) and DESIGN.md left unedited
- [x] Weekly-goal validation/action/store and local-date/weekly selectors
- [x] Recharts 3.11.3 installed only; weekly learning-activity chart on Progress
- [x] Real Dashboard with welcome, overview cards, active plans, upcoming tasks,
      project overview, weekly goal, recent activity, quick actions and full
      TaskDetailsModal interactions
- [x] Real Progress with summary metrics, lifetime completed tasks, chart,
      plan/project progress and goal indicator
- [x] Settings weekly goal section; Achievements placeholder copy update
- [x] Unit tests (29 files, 240 tests) and Playwright tests (108 tests)
- [x] Captures `captures/phase-4/` (48 images) and review images per submission
- [x] Gemini review round 1 (A and B) — both `APPROVED`
- [x] Documentation (README, PLAN, LEARNING_NOTES)
- [x] Owner review and approval of Phase 4 (OWNER APPROVED / COMPLETE, 2026-12-30)

## P4.12 Commands and results (Phase 4)

| Command | Result |
| --- | --- |
| `git status` / `git log` (preflight) | `main` at `0cee8f9` matching `origin/main`; only approved untracked `docs/planning/PHASE_4_INSTRUCTIONS.md`; protected docs unchanged |
| `agy usage` (preflight) | 89% weekly limit remaining |
| `npm run lint` / `npm test` / `npm run build` (baseline) | Lint clean; 25 files, 218 tests; build passed |
| `npm run test:e2e` (baseline) | 95 tests passed |
| `agy-run.mjs design --plan PLAN.md --out DESIGN.md ...` | `RESULT: DESIGN_OK`; script wrote `DESIGN.md` |
| `npm install recharts` | Installed `recharts` 3.11.3 (`^3.11.3`); no other dependency added |
| `npm run lint` | Passed |
| `npm test` | 29 files, 240 tests passed |
| `npm run build` | Passed (Vite 8.4.6); chunk-size warning noted in P4.10 |
| `npm run test:e2e` | 108 tests passed (95 Phase 0–3 + 13 Phase 4) |
| `node e2e/capture-phase4.mjs http://localhost:5173` | 48 PNG captures in `captures/phase-4/` |
| `node e2e/review-capture-phase4.mjs A http://localhost:5173` | `screenshots/desktop.png`, `screenshots/mobile.png` (Submission A) |
| `agy-run.mjs review ... --round 1 --max 3` (A) | `RESULT: APPROVED`; `REVIEW.md` stamped round 1 |
| `node e2e/review-capture-phase4.mjs B http://localhost:5173` | `screenshots/desktop.png`, `screenshots/mobile.png` (Submission B) |
| `agy-run.mjs review ... --round 1 --max 3` (B) | `RESULT: APPROVED`; `REVIEW.md` stamped round 1 (latest on disk) |

---

# SkillTrack — Phase 3 Plan (Projects — Basic)

> **Phase 3 status: OWNER APPROVED / COMPLETE (approved 2026-12-30).**
> This section is the Phase 3 record; the Phase 2, Phase 1 and Phase 0 records
> below are preserved as written. Phase 3 instruction file:
> `docs/planning/PHASE_3_INSTRUCTIONS.md` (Revision 2, approved by the owner).
> Review round numbering for Phase 3 restarts at 1; two submissions per round
> (`/projects` = A, `/projects/:projectId` = B), maximum three rounds overall.
> Both latest submissions were `APPROVED` in round 2. Phase 4 has not started.

## P3.1 Goal

Implement Phase 3 — Projects (Basic) on top of the approved Phase 0, Phase 1 and
Phase 2 implementation: basic project CRUD, manual status, technologies,
repository and live links, calculated progress from assigned tasks, My Projects
(`/projects`) and Project page (`/projects/:projectId`), plus activation of the
existing optional `Task.projectId` relationship (Interpretation A), exact
project activity logging (Interpretation B), tests, captures, two-submission
Gemini design/review, docs and handoff. No Phase 4+ work.

## P3.2 Preflight findings (2026-12-29)

- Repository: `main` at commit `3bc919b` ("complete Phase 2 Tasks and
  Resources", matching `origin/main`), with only the approved untracked
  `docs/planning/PHASE_3_INSTRUCTIONS.md` present. No unexpected changes or
  stashes were found.
- Baseline before edits: `npm test` 20 files / 185 tests passed; `npm run lint`
  clean; `npm run build` passed; Playwright 83 tests passed.
- Port 5173 is occupied by an unrelated app (`comfy-store`). Without touching
  that process, SkillTrack Playwright checks use a temporary config outside the
  repo at `C:/Users/ADMIN/AppData/Local/Temp/skilltrack-pw-phase3.config.mjs`
  with baseURL `http://localhost:5174` and a SkillTrack dev server on 5174.
- Gemini quota before design: `agy usage` reports 100% weekly limit remaining
  (above the 10% stop threshold).
- Global workflow scripts inspected read-only: `agy-run.mjs` design/review and
  `shoot.mjs`. `design` copies `PLAN.md` to a scratch folder and writes
  `DESIGN.md` with a `DESIGN generated by agy` stamp. `review` reads only
  `screenshots/desktop.png` and `screenshots/mobile.png` and writes `REVIEW.md`;
  it does not clear the folder.

## P3.3 Scope (approved, D1–D6 settled)

- Store actions `src/store/actions/projects.js` (`createProject`,
  `updateProject`, `deleteProject`) wired into `createAppStore`; project
  progress selector `getProjectProgress` (completed assigned tasks / total,
  `null` when none); no stored progress.
- Project input validation in `src/storage/schema.js`: `projectInputSchema`
  with D4/D5 rules (startDate required and form default today; optional
  targetDate with targetDate >= startDate enforced in the input schema only;
  status default `planned`; repoUrl/liveUrl trimmed, blank -> null, no URL
  format validation; technologies comma-separated trim/remove empty/
  case-insensitive dedupe preserving first capitalization). `projectSchema`
  and `taskSchema` unchanged; no schemaVersion change or migration.
- Project activity logging per D3: `project-created` once on create;
  `project-completed` only on non-completed -> completed status transition;
  no event on revert, ordinary edits, non-completed transitions or deletion;
  existing Phase 1/2 events unchanged.
- Task-project activation per D2 Interpretation A: `taskInputSchema` accepts
  optional nullable `projectId`; `createTask`/`updateTask` accept and validate
  it through `getLinkOwnershipErrors`/`assertLinkOwnership`; shared
  `TaskFormModal` (used on `/tasks` and Learning Details Add Task) gets an
  optional Project select; TaskCard/TaskDetailsModal/taskHelpers display the
  project where appropriate; existing saved `Task.projectId` values preserved
  and explicitly tested; no project filter on `/tasks` and no task-management
  controls on the Project page.
- Real pages replacing Phase 1 placeholders: My Projects (`/projects`) and
  Project page (`/projects/:projectId`). Project page has a read-only assigned
  tasks list whose entries link to `/tasks`; invalid project id shows a clear
  not-found state preserving compatible h1 behavior.
- Project delete cascade: remove only the project; clear `projectId` only on
  tasks belonging to that project; preserve tasks with all other fields and
  plan/skill/topic associations and preserve all activity history; no
  project-deleted event.
- D1: screenshots excluded entirely (no fields, uploads, storage, display).
  Milestones excluded (Priority 2). No screenshots UI, no milestone
  placeholders, no project page task controls, no `/tasks` project filter.
- Unit and Playwright tests, `captures/phase-3/`, two-submission Gemini review
  (A `/projects`, B `/projects/:projectId`; same round number; max 3 rounds;
  per-submission verdicts recorded), documentation and learning notes.

## P3.4 Not building in Phase 3

- Project screenshots in any form; milestones or milestone deadlines/UI;
  detailed project management beyond basic projects; project page task
  create/edit/complete/delete controls or Add Task entry point; project filter
  on `/tasks`; Dashboard, Progress page/charts, Achievements, Recharts, weekly
  goal/weekly learning task selector; reminders/notifications; Priority 2/3
  features; new dependencies; architecture, stack or data-model changes.

## P3.5 Design requirements (full text of DESIGN_BRIEF.md)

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

Potential shared components include: - Sidebar. - Top navigation. -
Page header. - Statistic card. - Learning plan card. - Roadmap card. -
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

## P3.6 Phase 3 design task (for Gemini)

Extend the approved Phase 0–2 visual system (tokens in
`src/styles/tokens.css`, existing shared components and pages) to cover
Phase 3 — Projects (Basic). Keep the existing look: neutral slate surfaces,
indigo primary, restrained semantic colours, 1px borders, 12px card radius,
existing fonts and the same spacing/typography conventions. Do not redesign
Phase 0–2 elements. Provide concrete, numbered spec values (px, rem,
weights, token names) for the following. D1 prohibits any project screenshot
feature; milestones are out of scope; `/tasks` gains no project filter; the
Project page has no task create/edit/complete/delete controls.

Existing tokens: `--bg`, `--surface`, `--surface-muted`, `--surface-elevated`,
`--border`, `--border-strong`, `--fg`, `--fg-muted`, `--primary`,
`--primary-hover`, `--primary-fg`, `--primary-subtle`, `--success`,
`--success-subtle`, `--warning`, `--warning-subtle`, `--danger`,
`--danger-subtle`, `--radius-sm/md/lg`, `--shadow-sm`, `--shadow-hover`.

Specify:

1. **My Projects page (`/projects`)** — desktop 1440px and mobile 390px
   layout: page header "My Projects" with subtitle and primary "New Project"
   action (full-width on mobile, right-aligned on desktop like My Tasks); a
   responsive grid/list of project cards (1 column mobile, 2 columns
   medium/tablet, 3 columns extra-large desktop or similar) and an honest
   empty state when there are no projects. No invented statistics, no status
   filter or other unapproved controls.
2. **Project card** — fields: title, description (truncated to a sensible
   line limit), status badge, progress bar with honest "No tasks yet" empty
   state when no tasks are assigned, relevant dates (Started / Target when
   present), technologies as compact pills/chips (wrap and truncate/overflow
   safely with many items), repository and live URL external links when
   present (safe target/rel, visible labels/icons, wrapping/truncation rules),
   and compact Edit/Delete icon buttons. Card title opens
   `/projects/:projectId` (stretched link like PlanCard), with hover/focus
   treatment. Status mapping: planned neutral, in-progress primary, on-hold
   warning, completed success, with label/icon and never colour alone.
3. **Project page (`/projects/:projectId`)** — back link "Back to My
   Projects"; header with project title, status badge, description, dates,
   Edit and Delete actions; summary card with calculated progress bar
   (emptyLabel "No tasks yet"), technologies, safe repository/live links;
   read-only "Assigned Tasks" section listing tasks assigned to the project
   (title, status, priority, due date/overdue/upcoming, learning link, each
   entry linking to `/tasks`) with an honest empty state when no tasks are
   assigned. No task creation/editing/completion/deletion controls, no Add
   Task entry point, no milestones section, no screenshots. Invalid/missing
   project state: clear not-found empty state with heading compatible with the
   existing `h1` "Project" and "Back to My Projects" link.
4. **Project form modal** — create/edit dialog fields: Title (required),
   Description (textarea), Start date (required, defaults today), Target date
   (optional, hint), Status select (Planned, In Progress, On Hold, Completed;
   default Planned), Technologies (single-line comma-separated text input
   with helper text explaining commas/trim/dedupe), Repository URL and Live URL
   (optional text inputs, trimmed, blank saved as null, no URL-format
   validation), validation states with inline messages, footer Cancel/Save
   actions, mobile 390px layout and scrolling, focus/Escape/backdrop inherited
   from Modal.
5. **Project delete confirmation** — ConfirmDialog wording explaining that
   the project is removed, its tasks are kept with only their project link
   cleared and their other associations preserved, and activity history is
   kept; concise honest wording when no tasks are affected; danger styling
   from Phase 1/2 kept.
6. **Task UI project activation (Interpretation A)** — add an optional Project
   select (None + project titles) to the existing shared TaskFormModal on
   both `/tasks` and Learning Details Add Task, placed consistently with the
   existing priority/due date and "Link to learning" fieldset; preserve the
   existing form layout, validation and footer. Specify how a task's project
   is displayed on TaskCard and in TaskDetailsModal (for example a separate
   `Project: <title>` badge/label alongside existing learning link), ensuring
   it wraps safely on mobile. TasksPage keeps only status/priority/plan
   filters (no project filter).
7. **Read-only Project task list** — visual design for task rows on the
   Project page (distinct from interactive TaskCard controls): status and
   priority badges, due state (overdue/upcoming/neutral) using tokens + icons
   + text, learning link, title, and a clear link/affordance to open the
   centralized `/tasks` page; no completion checkbox or edit/delete buttons.
8. **States and empty states** — My Projects empty state (create action),
   Project page assigned-tasks empty state, invalid project state, long
   titles/descriptions/technologies/URLs wrapping safely, and no horizontal
   overflow at 1440/390.
9. **Accessibility and mobile** — focus rings, 40px+ mobile touch targets,
   accessible icon-button labels, external link safety and names, statuses
   never by colour alone, contrast, reduced motion, keyboard/focus behavior
   inherited from existing Modal/ConfirmDialog, and screen-reader-friendly
   project/technology lists.
10. **Theme notes** — Light and Dark using existing tokens; only propose a new
    token if essential and give both Light and Dark values.

Review page decision (D6): two submissions per round — (A) `/projects` at
1440/390, (B) `/projects/:projectId` at 1440/390, default System theme
(Light-resolved), real UI-created project/task data; maximum 3 rounds overall;
record each submission and verdict separately in PLAN.md; no `/tasks` third
submission.

## P3.7 Design and review status (Phase 3)

- **Gemini design:** ran. Exact command:
  `node C:\Users\ADMIN\.claude\workflow\bin\agy-run.mjs design --plan PLAN.md --out DESIGN.md --request "Phase 3 — Projects (Basic) only: ..."`
  Result: `RESULT: DESIGN_OK`; the global script wrote `DESIGN.md` (stamp:
  `DESIGN generated by agy | conversation=114b363e-bc8e-4784-8f8a-e0d902cdb86c`).
  Claude Code did not edit `DESIGN.md`.
- **Gemini review:** two submissions per round, max 3 rounds, round numbering
  restarted at 1 for Phase 3. Latest results: Submission A round 2 `APPROVED`;
  Submission B round 2 `APPROVED`. Overall Phase 3 review status: `APPROVED`
  (both latest submissions approved with the `REVIEWED_BY: agy` stamp).
- **Review coverage limit:** each submission reviewed only its two images
  (1440/390, default System theme resolved to Light). Dark theme, dialogs,
  interactions, `/tasks` project assignment, modals and storage states were
  covered by `captures/phase-3/`, Playwright and unit tests, not by Gemini.

### Review-round record (Phase 3)

Two submissions per round: **A = `/projects`**, **B = `/projects/:projectId`**.
Each submission used the global review command with
`screenshots/desktop.png` and `screenshots/mobile.png` after checking
`screenshots/` contained only those two files. Maximum 3 rounds overall.
`REVIEW.md` is overwritten by each submission, so each verdict/stamp is recorded
here.

| Round | Submission | Page | Result | New `REVIEW.md` produced with stamp? | Notes |
| --- | --- | --- | --- | --- | --- |
| 1 | A | `/projects` (1440/390, default Light) | `CHANGES_REQUESTED` | Yes — `REVIEWED_BY: agy`, `round=1/3`, `verdict=CHANGES`, conversation `2c0799b2-c055-4aac-89c9-b26a1002248f` | 1) Desktop projects grid at 1440 showed 2 columns instead of 3 — fixed with exact `.projects-grid` breakpoints (1 / 2 from 768 / 3 from 1200). 2) Mobile top bar shows page title instead of SkillTrack brand — declined as an approved Phase 0 shell change outside Phase 3 scope (see P3.8). 3) Card delete icon was red by default — fixed to muted default with danger only on hover. |
| 1 | B | `/projects/:projectId` (1440/390, default Light) | `CHANGES_REQUESTED` | Yes — `REVIEWED_BY: agy`, `round=1/3`, `verdict=CHANGES`, conversation `3c180fbb-a928-4995-b224-2a51f10f20e6` | 1) Project page Delete button lacked a border — fixed with danger-outline style (border + danger text). 2) Progress ratio sat inline beside the bar instead of the Progress label row — fixed to right-aligned ratio in the header row with full-width bar below. 3) Mobile top bar missing SkillTrack brand — declined as in A (see P3.8). |
| 2 | A | `/projects` | `APPROVED` | Yes — `REVIEWED_BY: agy`, `round=2/3`, `verdict=APPROVED`, conversation `b8000542-8ba8-49e5-88f0-630e6305af75` | No corrections requested. |
| 2 | B | `/projects/:projectId` | `APPROVED` | Yes — `REVIEWED_BY: agy`, `round=2/3`, `verdict=APPROVED`, conversation `d98bfaa5-e04a-4328-ba2f-9faa93c4825e` | No corrections requested. |

Overall Phase 3 review status: both latest submissions (round 2 A and B) are
`APPROVED`. The latest `REVIEW.md` on disk is Submission B round 2 with the
`REVIEWED_BY: agy` stamp; Submission A round 2's verdict is recorded from the
actual printed `RESULT: APPROVED` and its stamp above.

**Review capture substitution (owner-approved via D6):**
`e2e/review-capture-phase3.mjs` (`npm run capture:review:phase3 -- A|B`) creates
real data through the UI, clears old `.png` files from `screenshots/`, and
writes exactly `screenshots/desktop.png` and `screenshots/mobile.png`.
Reproducible setup (content deterministic; IDs random):
1. Open `/roadmaps` and click **Add to My Learning** on **Frontend Development**.
2. On `/projects`, create **Portfolio Website** via dialog: description
   "A responsive personal portfolio with project case studies and dark mode.",
   start today−10, target today+20, status In Progress, technologies
   `React, Vite, Tailwind CSS, JavaScript`, repository
   `https://github.com/example/portfolio`, live `https://portfolio.example.com`.
   Create **Learning Tracker API**: description "A small REST API for tracking
   learning goals and study sessions.", start today+2, status Planned,
   technologies `Node.js, Express, SQLite`, repository
   `https://github.com/example/learning-tracker-api`.
3. On `/tasks`, create via dialogs four tasks assigned to **Portfolio Website**:
   *Build responsive header* (due today−1, high, plan Frontend Development,
   skill HTML & CSS Fundamentals, topic Flexbox and Grid — pending overdue),
   *Set up Vite and Tailwind* (due today−2, medium, plan — completed),
   *Implement project cards* (due today+3, medium, plan, skill React Basics —
   pending upcoming), *Write project README* (no due date, low, project-only —
   completed). Mark *Set up Vite and Tailwind* and *Write project README*
   complete. Portfolio Website progress becomes 50% (2/4 tasks).
4. Submission A captures `/projects`; Submission B captures
   `/projects/:projectId`. Both at 1440×900 and 390×844, default System theme
   resolved to Light.

## P3.8 Deviations from DESIGN.md

1. **Mobile top-bar SkillTrack brand not added (round 1 A item 2 and round 1 B
   item 3 declined).** The mobile top bar is the approved Phase 0 shell
   (`src/app/layout/TopBar.jsx`), which shows the hamburger button, page title
   and theme toggle. Phase 3 instructions rule 15 limit changes to Phase 0–2
   files to the listed Phase 3 additions; modifying the shared top bar would
   change every page and conflict with the approved Phase 0 shell. Kept the
   existing approved shell; this deviation was documented in the handoff and
   accepted with owner approval of Phase 3 on 2026-12-30.
2. **Existing token names/values kept.** `DESIGN.md` section 4 lists several
   values differing from `tokens.css` (for example dark `--bg` `#0B1120` vs
   existing `#0B0F19`, `--danger` `#DC2626` vs existing `#B91C1C`); it also says
   all colours reference `tokens.css` and no new tokens are required. Existing
   approved Phase 0–2 tokens are used unchanged, with no new tokens.
3. **Project page Edit/Delete button heights** use the existing shared button
   `sm` sizing (40px mobile, 36px desktop) rather than a separate 38px desktop
   height; the danger-outline border, colours and mobile 40px touch height match
   the design.
4. **Project delete confirmation title/wording** follows DESIGN section 7E
   (`Delete project?` with the project title and assigned-task/activity wording)
   using the app's curly quotes; it also explicitly keeps tasks' details and
   learning links with only the project link cleared.
5. **Screenshots and milestones excluded** per D1 and Phase 3 scope, as
   `DESIGN.md` also states.
6. **Review capture substitution** recorded in P3.7 (owner-approved D6).
7. **Intentional Phase 2 test updates:** `src/store/actions/tasks.test.js` was
   updated because `projectId` is now editable/preserved-only-when-omitted
   (Phase 2 expected an ignored `projectId: null` to preserve `p-1`), and a new
   test covers changing/clearing/rejecting unknown projects.
   `src/store/actions/cascades.test.js` gained a test that plan/skill/topic
   deletes preserve `task.projectId`. No Phase 0/1/2 tests were deleted or
   weakened.

## P3.9 Outstanding items and known limitations

- Phase 3 is OWNER APPROVED / COMPLETE (approved 2026-12-30). Phase 4 has not
  started and requires explicit owner authorization.
- The mobile top-bar brand request from round 1 A/B was declined as a Phase 0
  shell change outside Phase 3 scope (see P3.8).
- Project screenshots and milestones are intentionally not built (D1 and scope).
- `/tasks` intentionally has no project filter and `/projects/:projectId` has no
  task create/edit/complete/delete controls (D2).
- Gemini's Phase 3 review covered only two submissions at 1440/390 in the
  default Light-resolved theme; Dark theme, dialogs and other interactions were
  checked by `captures/phase-3/`, Playwright and unit tests, not Gemini.
- Port 5173 is occupied by an unrelated app (`comfy-store`) on this machine;
  SkillTrack browser checks used a temporary config outside the repo on port
  5174 without touching that process. `playwright.config.js` itself remains on
  port 5173 by default.

## P3.10 Phase 3 checklist

- [x] Preflight and baseline (185 unit, 83 e2e, lint, build) passed; quota 100%
- [x] Gemini design ran (`DESIGN_OK`) and DESIGN.md left unedited
- [x] Project actions, input validation, selectors and store wiring
- [x] Task-project activation (shared TaskFormModal, cards/details, saved
      `Task.projectId` preservation, no `/tasks` project filter)
- [x] My Projects and Project page components/pages; not-found state
- [x] Project activity logging and delete cascade/messages
- [x] Unit tests (25 files, 218 tests) and Playwright tests (95 tests)
- [x] Captures `captures/phase-3/` (48 images) and review images per submission
- [x] Gemini review rounds 1–2 (A and B) — latest both `APPROVED`
- [x] Documentation (README, PLAN, LEARNING_NOTES)
- [x] Owner review and approval of Phase 3 (OWNER APPROVED / COMPLETE, 2026-12-30)

## P3.11 Commands and results (Phase 3)

| Command | Result |
| --- | --- |
| `git status` / `git log` (preflight) | `main` at `3bc919b` matching `origin/main`; only approved untracked `docs/planning/PHASE_3_INSTRUCTIONS.md` |
| `npm test` (baseline) | 20 files, 185 tests passed |
| `npm run test:e2e` (baseline; temp config on 5174) | 83 tests passed (port 5173 occupied by unrelated `comfy-store`) |
| `npm run lint` / `npm run build` (baseline) | Passed |
| `agy usage` | 100% weekly limit remaining |
| `agy-run.mjs design --plan PLAN.md --out DESIGN.md ...` | `RESULT: DESIGN_OK`; script wrote `DESIGN.md` |
| `npm run lint` | Passed |
| `npm test` | 25 files, 218 tests passed |
| `npm run build` | Passed (Vite 8.4.6) |
| `npm run test:e2e` (temp config on 5174) | 95 tests passed (83 Phase 0–2 + 12 Phase 3) |
| `node e2e/capture-phase3.mjs http://localhost:5174` | 48 PNG captures in `captures/phase-3/` |
| `node e2e/review-capture-phase3.mjs A http://localhost:5174` | `screenshots/desktop.png`, `screenshots/mobile.png` (Submission A) |
| `agy-run.mjs review ... --round 1 --max 3` (A) | `RESULT: CHANGES_REQUESTED`; `REVIEW.md` stamped round 1 |
| `node e2e/review-capture-phase3.mjs B http://localhost:5174` | `screenshots/desktop.png`, `screenshots/mobile.png` (Submission B) |
| `agy-run.mjs review ... --round 1 --max 3` (B) | `RESULT: CHANGES_REQUESTED`; `REVIEW.md` stamped round 1 |
| `agy-run.mjs review ... --round 2 --max 3` (A) | `RESULT: APPROVED`; `REVIEW.md` stamped round 2 |
| `agy-run.mjs review ... --round 2 --max 3` (B) | `RESULT: APPROVED`; `REVIEW.md` stamped round 2 (latest on disk) |
| Re-run after round 1 fixes: `npm run lint`, `npm test`, `npm run build`, Playwright, captures | All passed (218 unit, 95 e2e, 48 captures) |

# SkillTrack — Phase 2 Plan (Tasks and Resources)

> **Phase 2 status: implementation complete; awaiting owner approval of the
> handoff.** This section is the Phase 2 record; the Phase 1 and Phase 0 records
> below are preserved as written. Phase 2 instruction file:
> `docs/planning/PHASE_2_INSTRUCTIONS.md` (Revision 2, approved by the owner).
> Review round numbering for Phase 2 restarted at 1; the two-submission review
> reached `APPROVED` for both submissions in round 3. Phase 3 has not started.

## P2.1 Goal

Implement Phase 2 — Tasks and Resources on top of the approved Phase 0 and
Phase 1 foundation: task CRUD, completion, due dates, priority, plan/skill/topic
assignment, filters, sorting, overdue/upcoming indicators and task dialogs on
`/tasks`; resources, recommended resources and an Add Task entry point in
Learning Details; the approved delete-cascade extension; exact activity logging;
tests, captures, Gemini design/review, docs and handoff. No Phase 3+ work.

## P2.2 Preflight findings (2026-12-28)

- Repository: `main` at commit `52648fb` ("complete Phase 1 Learning Core",
  matching `origin/main`), with the owner-approved Phase 1 closure edits to
  `PLAN.md`/`README.md` and `docs/planning/PHASE_2_INSTRUCTIONS.md` untracked.
  No unexpected repository changes were found.
- Baseline before edits: `npm run lint` clean, `npm test` 15 files / 155 tests
  passed, `npm run build` passed, Playwright 70 tests passed (50 Phase 0 + 20
  Phase 1) against a SkillTrack dev server on port 5174 (an unrelated app was
  listening on 5173, so SkillTrack checks use 5174 without touching it).
- Gemini quota before design: 91% remaining (above the 10% stop threshold).

## P2.3 Scope (approved)

- Store actions (`src/store/actions/tasks.js`, `resources.js`) following the
  Phase 1 pure-action pattern; exact activity events `task-created`,
  `task-completed`, `resource-completed`; excluded events not logged.
- Selectors/date helpers: overdue (pending, due before today), **upcoming =
  pending and today ≤ dueDate ≤ today + 7 days inclusive; completed tasks are
  neither**; filters status/priority/plan; sort due date/priority/created date;
  `addDays`; no weekly selector (deferred to Phase 4).
- Zod input validation for tasks/resources; link hierarchy + ownership checks.
- `src/data/recommendedResources.js` frozen; **category matching between
  Frontend, Backend and Design plans and recommendations**; honest empty state;
  read-only (no Add to My Resources).
- Real `/tasks` page with task list, completion, filters, sort, overdue/upcoming
  indicators and create/edit/details/delete dialogs at 1440px and 390px.
- Learning Details additive UI: Resources section (CRUD, plan/skill/topic links,
  saved/completed, external link), Recommended Resources section, and an **Add
  Task entry point** pre-linked to the current plan and optionally skill/topic
  (shared `TaskFormModal`; full task management stays on `/tasks`).
- Approved narrowly scoped Phase 1 delete-cascade extension: deleting a plan,
  skill or topic removes associated resources and clears task links per
  `TECHNICAL_PLAN.md` section 5; existing Phase 1 wording/behavior preserved
  when no tasks/resources are affected.
- Unit and Playwright tests, `captures/phase-2/`, two-submission Gemini review
  (`/tasks` = Submission A, Learning Details resource management = Submission
  B; same round number; max 3 rounds overall; per-submission verdicts recorded),
  docs and handoff.

## P2.4 Not building in Phase 2

- No projects/project assignment UI (`projectId` stays optional, no project
  functionality), Dashboard, Progress page/charts, Achievements, weekly goal or
  weekly task selector, reminders/notifications, Priority 2/3 features, new
  /resources route, duplicate task management in Learning Details, new
  dependencies or architecture changes.

## P2.5 Design requirements (full text of DESIGN_BRIEF.md)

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

## P2.6 Phase 2 design task (for Gemini)

Extend the approved Phase 0/Phase 1 visual system (tokens in
`src/styles/tokens.css`, existing components) to cover Phase 2. Provide
concrete, numbered spec values (px, rem, weights, token names) for the
following. Keep the existing look: neutral slate surfaces, indigo primary,
restrained semantic colours, 1px borders, 12px card radius, existing fonts.

Existing tokens: `--bg`, `--surface`, `--surface-muted`, `--surface-elevated`,
`--border`, `--border-strong`, `--fg`, `--fg-muted`, `--primary`,
`--primary-hover`, `--primary-fg`, `--primary-subtle`, `--success`,
`--success-subtle`, `--warning`, `--warning-subtle`, `--danger`,
`--danger-subtle`, `--radius-sm/md/lg`, `--shadow-sm`, `--shadow-hover`.

Specify:

1. **My Tasks page (`/tasks`)** — desktop 1440px and mobile 390px layout:
   page header with primary "New Task" action; a task overview/filter bar
   (status filter, priority filter, plan filter, sort control) — use
   segmented controls/selects consistent with My Learning, no project or
   weekly controls; task list cards/rows with title, description, due date or
   "No due date", priority badge, completion checkbox, linked plan/skill/topic
   path, created date and edit/details/delete actions. Show how pending,
   completed (muted/strikethrough), overdue (danger), upcoming (warning) and
   high-priority states are visually distinguished with tokens + icon/text,
   never colour alone. Empty states (no tasks, no filter matches).
2. **Task dialogs** — create/edit task dialog fields (title, description,
   due date, priority select default medium, optional learning plan, optional
   skill, optional topic, with dependent selects), spacing, inline validation
   message placement, footer actions; read-only details dialog layout
   (definition list of task info, Edit/Delete actions); mobile 390px layout
   and scrolling; focus/Escape/backdrop behaviour inherited from Modal.
3. **Learning Details additions** — Resources section (header + Add Resource
   action, resource cards/rows with type badge, title, description, external
   link, saved/completed status toggle, association label, edit/delete);
   Recommended Resources section (visually distinct read-only reference
   cards/list, external link, empty state); "Add Task" entry point placement
   in Learning Details (e.g. near Skills & Topics header or plan summary) that
   opens the shared task dialog pre-linked to the plan/skill/topic. Keep the
   existing plan/skills/topics layout intact.
4. **Resource dialogs** — add/edit resource fields (title, type select, URL
   with note-optional hint, description, optional skill/topic), validation
   states, footer actions, mobile layout.
5. **Delete confirmations** — updated ConfirmDialog wording showing removed
   resources and kept tasks/activity; keep danger styling from Phase 1.
6. **States and accessibility** — focus rings, checkbox/button sizes (40px+
   mobile touch targets), status not by colour alone, contrast, reduced
   motion, screen-reader labels for task/resource actions, and no horizontal
   overflow at 1440/390.
7. **Theme notes** — Light and Dark using existing tokens; only propose a new
   token if essential and give both values.

Review page decision (Owner decision 11): two submissions per round — (A)
`/tasks` at 1440/390, (B) `/learning/:planId` resource management and
recommended resources at 1440/390, default System theme (Light-resolved),
real UI-created data, reproducible steps recorded in PLAN.md.

## P2.7 Decisions recorded (owner-approved)

- Phase 1 delete-cascade extension allowed and narrowly scoped.
- Learning Details Add Task entry point; no duplicated task management.
- Recommended resources category matching (Frontend, Backend, Design); no
  Add to My Resources.
- Two-submission Gemini review per round; max 3 rounds overall; per-submission
  verdicts.
- Upcoming boundary: today..today+7 inclusive; earlier pending = overdue;
  completed tasks neither.
- `projectId` optional preserved, no project UI.
- Weekly task selector deferred to Phase 4.

## P2.8 Review-round record (Phase 2)

Two submissions per round: **A = `/tasks`**, **B = Learning Details resource
management** (`/learning/:planId`). Each submission uses the global review
command with `screenshots/desktop.png` and `screenshots/mobile.png`; both are
part of the same round; maximum 3 rounds overall for Phase 2. `REVIEW.md` is
overwritten by each submission, so both verdicts/stamps are recorded here.

| Round | Submission | Page | Result | New `REVIEW.md` produced with stamp? | Notes |
| --- | --- | --- | --- | --- | --- |
| 1 | A | `/tasks` (1440/390, default Light) | `CHANGES_REQUESTED` | Yes — `REVIEWED_BY: agy`, `round=1/3`, `verdict=CHANGES`, conversation `7c4fb820-51c5-4926-b279-e52fcdf4440a` | 1) mobile Filter & Sort toolbar should be a 2-column grid with Status full-width on top — fixed (`grid-cols-2`, status full width). 2) desktop `Status` should not stretch; `Sort by` separated via `margin-left: auto` — fixed. 3) desktop Top Bar right side has only the theme toggle; notification indicator and user profile menu missing — declined notification/avatar as non-functional controls (see P2.9). |
| 1 | B | `/learning/:planId` resources + recommended (1440/390, default Light) | `CHANGES_REQUESTED` | Yes — `REVIEWED_BY: agy`, `round=1/3`, `verdict=CHANGES`, conversation `402c752d-2861-453b-9ec3-908ed6122c38` | 1) mobile skill card secondary row overflows and wraps the Delete icon to an orphan line — fixed by placing the progress pill on its own row and the `+ Add Topic` + icon actions in one `flex-shrink-0` row. |
| 2 | A | `/tasks` | `CHANGES_REQUESTED` | Yes — `REVIEWED_BY: agy`, `round=2/3`, `verdict=CHANGES`, conversation `86056536-6d09-4131-9936-37c26a4893a6` | 1) completed task showed redundant `Completed` + `Done` badges — fixed to one success-styled `Completed` badge with checkmark icon. 2) mobile `Sort by` sat alone in half a row — fixed to span both columns on mobile. |
| 2 | B | `/learning/:planId` resources + recommended | `APPROVED` | Yes — `REVIEWED_BY: agy`, `round=2/3`, `verdict=APPROVED`, conversation `74d5bb1e-c3e8-4310-adec-d4540771764b` | No corrections requested for Submission B. |
| 3 | A | `/tasks` | `APPROVED` | Yes — `REVIEWED_BY: agy`, `round=3/3`, `verdict=APPROVED`, conversation `d5154067-c825-4506-961a-629be67a0fab` | No corrections requested. |
| 3 | B | `/learning/:planId` resources + recommended | `APPROVED` | Yes — `REVIEWED_BY: agy`, `round=3/3`, `verdict=APPROVED`, conversation `cb18cb49-264a-4c76-823c-eef5afb316da` | No corrections requested. |

Overall Phase 2 review status: both latest submissions (round 3 A and B) are
`APPROVED`. The latest `REVIEW.md` on disk is Submission B round 3 with the
`REVIEWED_BY: agy` stamp; Submission A round 3's verdict is recorded from the
actual printed `RESULT: APPROVED` and its stamp above.

**Review capture substitution (owner-approved, same as Phase 1):** the global
`shoot.mjs` starts from empty storage, so `e2e/review-capture-phase2.mjs`
(`npm run capture:review:phase2 -- A|B`) creates real data through the UI and
writes exactly `screenshots/desktop.png` and `screenshots/mobile.png` after
clearing older `.png` files from `screenshots/`. Reproducible setup:
1. Open `/roadmaps`, click **Add to My Learning** on **Frontend Development**.
2. On `/tasks`, create via dialogs: *Review Flexbox and Grid* (due yesterday,
   high, plan Frontend Development, skill HTML & CSS Fundamentals, topic
   Flexbox and Grid), *Build a React component* (due today+3, medium, plan,
   skill React Basics), *Set up Vite project* (due today, low, plan); mark
   *Set up Vite project* complete.
3. On the plan's Learning Details, add resources via dialog: *MDN Web Docs*
   (documentation, plan-level, saved), *React Learn Tutorial* (tutorial, skill
   React Basics, saved), *Semantic HTML notes* (note, skill HTML & CSS
   Fundamentals, topic Semantic HTML); mark it completed.
4. Submission A captures `/tasks`; Submission B captures `/learning/:planId`.
   Both at 1440×900 and 390×844, default System theme resolved to Light.

## P2.9 Deviations from DESIGN.md

1. **Desktop top-bar notification indicator and user profile menu not added**
   (round 1 Submission A item 3 declined in part, same as Phase 1): the project
   rules forbid non-functional controls and those features are not Phase 2
   scope. The functional theme toggle is present.
2. **Token names and system font stack kept from Phase 0/1** (DESIGN.md lists
   alternate names such as `--bg-canvas`, `--text-primary`); existing role
   tokens and system fonts are used, with no new dependencies/font downloads.
3. **DESIGN.md resource types mention `Course`/`Book`/`Other`; the approved
   data model uses video, article, documentation, tutorial and note**, so the
   UI shows those five approved types.
4. **Resource completion is a `Mark Completed` / `Mark Saved` button plus a
   status badge** (DESIGN.md allows a toggle/badge); the Resource entity has no
   `completedAt` field, so no completion timestamp is stored or shown.
5. **Task details footer uses `Mark Complete`/`Mark Pending`, `Edit`, `Delete`**
   with the existing `Modal` and `ConfirmDialog` components; delete confirm
   title uses the task title (`Delete task “<title>”?`) and wording states what
   is removed and kept.
6. **Phase 1 delete-cascade messages keep the exact Phase 1 wording when no
   tasks/resources are affected** (required by the approved instructions), and
   show the cascade sentence when affected.
7. **Review capture substitution** as recorded in P2.8 (owner-approved).
8. **Top-bar / other shell elements** (e.g. notification indicator, profile
   menu) are not functional and were not added.

## P2.10 Outstanding items and known limitations

- Phase 3 has not started and must wait for explicit owner approval of Phase 2.
- Notification indicator and user profile menu are not implemented by design
  (declined round 1 Submission A item 3; see P2.9).
- Project assignment UI is deferred to Phase 3; `projectId` stays optional and
  existing values are preserved by task updates (Owner decision 1).
- Weekly learning task selector/goal are deferred to Phase 4 (Owner decision 6).
- Gemini's Phase 2 review was limited to two submissions per round (Learning
  Details resource management and `/tasks`, Light-resolved default theme, two
  images each); modals, Dark theme, other pages, keyboard behaviour and storage
  states were covered by `captures/phase-2/` and Playwright, not by Gemini.
- Recommended resources are static curated links; matching is category-based
  (Frontend/Backend/Design) per Owner decision 10.
- `screenshots/` contains only Submission B's final images (last written);
  Submission A's approved round-3 images were overwritten by B in the same
  round (each submission writes the same two filenames). Both verdicts are
  recorded in P2.8.

## P2.11 Phase 2 checklist

- [x] Preflight and baseline (155 unit, 70 e2e, lint, build) passed
- [x] Gemini quota check (91%) and design (`DESIGN_OK`)
- [x] Store actions tasks/resources/activity and selectors/date helpers
- [x] Validation schemas and link/recommended resources data
- [x] Learning Details: resources, recommended resources, Add Task entry point
- [x] Delete cascades and messages; activity logging
- [x] My Tasks page and task dialogs
- [x] Unit tests (20 files, 185 tests) and Playwright tests (83 tests)
- [x] Captures `captures/phase-2/` (48 images) and two review submissions
- [x] Gemini review rounds 1–3 (A and B) — latest both `APPROVED`
- [x] Documentation (README, PLAN, LEARNING_NOTES)
- [ ] Owner review and approval of Phase 2 (required before Phase 3)

---

# SkillTrack — Phase 1 Plan (Learning Core)

> **Phase 1 status: complete and owner-approved (2026-12-28).** The owner accepted
> the documented `syncSkillCompletion` fourth-parameter deviation. Phase 2 has not
> started. The Phase 1 and Phase 0 records below are preserved as written.
> Phase 1 instruction file: `docs/planning/PHASE_1_INSTRUCTIONS.md` (approved by the owner).
> Round numbering for Phase 1 starts again at 1.
>
> **Closure verification (2026-12-28):** Git was clean at commit `52648fb`
> ("complete Phase 1 Learning Core", matching `origin/main`). Re-run checks
> passed: `npm run lint` clean, `npm test` 15 files / 155 tests passed,
> `npm run build` passed, and the full Playwright suite 70 tests passed (50
> Phase 0 + 20 Phase 1) against a SkillTrack dev server. No implementation or
> approved specification files were changed.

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

- Phase 1 was approved by the owner on 2026-12-28. Phase 2 has not started and
  requires owner approval of the Phase 2 instructions before work begins.
- The owner accepted the documented `syncSkillCompletion` optional fourth
  `action` parameter deviation when approving Phase 1.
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
- [x] Owner review and approval of Phase 1 (approved 2026-12-28; the documented `syncSkillCompletion` fourth-parameter deviation was accepted)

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
