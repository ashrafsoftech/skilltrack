SkillTrack — Phase 5 Review Context for Submission A: Learning Details (/learning/:planId)
Review round: 2 of 3. Submission A. Viewports: 1440×900 (desktop.png) and 390×844 (mobile.png). Theme: default System theme resolved to Light. Data: real UI-created data (see setup below).

IMPORTANT — REVIEW REFERENCE SCOPE:
- Phase 5 is Hardening only. Gemini design was deliberately skipped by the owner for Phase 5 (P5-D8). There is no new Phase 5 design specification.
- The project root DESIGN.md is the Phase 4 design specification and covers ONLY: Dashboard (/), Progress (/progress), and the Weekly learning goal section on Settings (/settings).
- Phase 4 DESIGN.md intentionally contains NO Learning Details specification. The submitted screenshots are of /learning/:planId Learning Details (the owner-approved Phase 5 Submission A page). The absence of Dashboard, Progress, Settings or other Phase 4 sections in these screenshots is NOT a defect. Do not request Dashboard/Progress/Settings sections or other unrelated pages. Do not fail this review because the page is not Dashboard, Progress or Settings.
- Assess the actual submitted Learning Details page against the applicable approved requirements below, visual/accessibility/responsive quality, and the existing approved design system (visual language, tokens, typography, spacing, components, accessibility). Do not demand unrelated pages, Phase 4 sections, or new/unapproved features.

APPLICABLE APPROVED REQUIREMENTS FOR THE SUBMITTED PAGE:

1. Phase 1 Step 9 — Learning Details page (/learning/:planId), approved:
- Display plan info (title, description, category, dates, StatusBadge, overall ProgressBar).
- List skills in order; each skill shows its own progress (from the selector) and completion state.
- Expanding a skill shows its topics, each independently toggleable.
- Add/edit/delete skill and topic, each through shared form controls and ConfirmDialog.
- Simple tracking (toggle a topic-less skill directly) and detailed tracking (expand into topics) both work.
- Not found / invalid planId shows a clear message rather than a blank page or crash.
- Plan completion status is manual (updatePlan) and independent from calculated progress.

2. Phase 2 Step 10.2 — additive Learning Details UI, approved:
- Preserve all existing plan, skill and topic UI and behavior.
- Resources section: heading "Resources" with "Add Resource" action; list current plan resources (plan-level and skill/topic-linked) with title, type badge/label, description, external URL link (safe target/rel; notes may have no link), saved/completed status toggle, association label, edit/delete actions; stable order; honest empty state.
- Resource creation/edit dialogs: title, type, URL (required except notes), description, optional skill/topic; plan fixed as context; validation; delete uses ConfirmDialog wording; no new /resources route.
- Recommended resources section: static relevant recommendations for the plan category (Frontend/Backend/Design matching), read-only, clearly separate reference items, title/type/description/external link, honest empty state, no Add to My Resources action.
- Add Task entry point: "Add Task" action opening the shared task dialog pre-linked to the current plan and optionally skill/topic; calls createTask; full task management remains on /tasks (no duplicated task list/filters/edit/delete on Learning Details).
- Invalid planId continues to show the existing "Plan not found" state.
- Recommended resources are read-only curated reference data; no invented statistics.

3. Phase 3–4 approved context affecting this page:
- Task project badges may show on task-related UI; no task list is shown in Learning Details (only the Add Task entry point).
- Existing role-based tokens from Phase 0–4 are used; Phase 5 approved dark-theme token contrast updates are: --primary #818CF8, --primary-fg #0B0F19, --danger #F87171 (plus dark --primary-hover #A5B4FC); light tokens unchanged. The submitted images use the default Light theme.
- No new features/redesign, no Priority 2/3 features.

4. Phase 5 Revision 3 — Hardening scope and approved decisions:
- Responsive audit at 1440×900 and 390×844 in Light and Dark (submitted images Light at 1440/390): no horizontal overflow, clipping, bad wrapping, hidden content, comfortable touch targets (mobile links/buttons 40px+), readable hierarchy.
- Accessibility pass: keyboard/focus visibility/accessible names/roles/labels/status not by colour alone (text + icon)/contrast/reduced motion; manual and Playwright checks only, no new accessibility dependency.
- Empty/error/edge states: honest empty state for Resources ("No resources added yet") and Recommended Resources, invalid plan state, form errors; no invented data; no global error boundary.
- Phase 5 approved fixes implemented on this page: mobile min-height 40px for Back to My Learning and Open Resource links; back link and section structure preserved; no redesign; existing shared components and tokens used.
- P5-D1: fix defects violating already-approved decisions; do not change deliberate prior wording/layout/scope choices.
- P5-D6: previously accepted deviations remain accepted (no top-bar notification/profile/search controls; no mobile top-bar SkillTrack brand; Phase 3/4 wording/height/token/animation choices remain). Do not request re-adding the mobile top-bar SkillTrack brand or notification/profile/search controls.
- P5-D7: minimatch advisory and Vite chunk warning are separate follow-ups, not visible UI defects.
- No achievements, notifications, streaks, goal history, advanced analytics or profile editing.

5. Existing approved visual system (from Phase 0–4 design, applicable visual language):
- Overall look: modern, clean, restrained SaaS productivity dashboard; neutral slate surfaces, 1px crisp borders, 12px card radius, indigo/blue-violet primary accent, restrained semantic colours (green success, amber warning/upcoming, red danger/overdue/error), readable sans-serif system font, clear hierarchy, generous but consistent spacing, subtle shadows, no excessive gradients/glassmorphism/decorative clutter/childish gamification.
- Shell: 240px desktop sidebar at 1440px; mobile below 1024px uses existing top bar (hamburger menu, page title, theme toggle) and slide-in drawer; no changes to Phase 0 shell.
- Typography: h1 28px/700 desktop (24px mobile); section h2 18–20px/600; card/body 14–16px; labels/meta 12–13px; readable line heights; no excessively small text.
- Spacing/containers: main max-width 1120px content in 1184px padded wrapper; card padding 20–24px desktop, 16–20px mobile; 12px/16px/24px gaps; existing radii/tokens.
- Shared components in use: PageHeader, CategoryPill, StatusBadge (semantic tone + label + icon where relevant), ProgressBar (null -> honest "No skills yet" empty state, never 0%), Button (primary/secondary/ghost/danger icon variants; mobile 40px+ targets), form controls, Modal/ConfirmDialog, EmptyState, Toast (polite live region), ResourceCard, RecommendedResources, SkillCard.
- Accessibility: visible focus outlines using primary token (2px, offset 2px on focus-visible); semantic landmarks/headings; icon buttons have aria-labels; colour never the only status cue; reduced motion respected; modal/drawer focus trap/Escape/backdrop/restoration inherited; skip-to-main link added in Phase 5.
- Existing tokens (Light / Dark):
  --bg #F8FAFC / #0B0F19; --surface #FFFFFF / #111827; --surface-muted #F1F5F9 / #1E293B; --surface-elevated #FFFFFF / #1F2937; --border #E2E8F0 / #1F2937; --border-strong #CBD5E1 / #334155; --fg #0F172A / #F8FAFC; --fg-muted #475569 / #94A3B8; --primary #4F46E5 / #818CF8; --primary-hover #4338CA / #A5B4FC; --primary-fg #FFFFFF / #0B0F19; --primary-subtle #EEF2FF / #1E1B4B; --success #15803D / #22C55E; --success-subtle #DCFCE7 / #052E16; --warning #B45309 / #F59E0B; --warning-subtle #FEF3C7 / #451A03; --danger #B91C1C / #F87171; --danger-subtle #FEE2E2 / #450A0A; radii 6/8/12px; subtle shadows.

6. Submitted screenshot setup (reproducible, real UI data):
- Frontend Development plan created by adding the roadmap from Explore Roadmaps; HTML & CSS Fundamentals skill marked complete (all 4 topics checked -> skill Complete, plan progress 25%).
- Completed Foundations plan created manually and marked Completed (not shown on this page).
- Portfolio Website project created (in-progress, technologies/links) and Learning Tracker API planned project; task "Build responsive header" etc. exist for Dashboard/Progress.
- Learning Tracker/Portfolio tasks are not listed on Learning Details (only Add Task entry point).
- On Learning Details, HTML & CSS Fundamentals is expanded to show 4 topics (Semantic HTML, CSS box model, Flexbox and Grid, Responsive design), all checked; JavaScript Fundamentals, React Basics, Tooling & Build Basics are collapsed (0/4 topics).
- Resources section has no user resources (honest empty state "No resources added yet" with Add Resource). Recommended Resources shows curated Frontend items (MDN Web Docs documentation, React Learn tutorial, web.dev Articles article) with external Open Resource links.
- Header actions: Back to My Learning, Add Task, Edit Plan, Mark Completed, Delete Plan. Plan header: Frontend category pill, Active status badge, title, description, Started date, No target date, 4 skills, progress 25%.
- Desktop/mobile screenshots include the existing 240px sidebar at 1440 and mobile top bar/hamburger/theme toggle at 390.

WHAT TO REVIEW:
Review only the actual submitted Learning Details screenshots (desktop.png 1440px and mobile.png 390px). Check visual hierarchy, alignment/spacing, typography, colour/token consistency, component consistency, desktop layout, mobile layout/responsiveness/no horizontal overflow/clipping, empty state honesty, accessibility concerns (labels, focus visibility where observable, contrast, statuses not by colour alone, touch targets), and consistency with the applicable requirements above. Do not request unrelated pages, missing Phase 4 Dashboard/Progress/Settings sections, new features, or changes to previously approved wording/layout/scope choices (P5-D6).

Output: The very first line of your reply must be exactly VERDICT: APPROVED or VERDICT: CHANGES. Use APPROVED only if there is nothing worth fixing for the submitted Learning Details page against the applicable requirements and visual system. If CHANGES, list each item with a number, the element, what is wrong, and the exact fix (specific and actionable), limited to defects on the submitted page that are in Phase 5 hardening scope (do not ask to change approved prior choices or add unrelated pages/features).
