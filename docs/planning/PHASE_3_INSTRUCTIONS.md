SkillTrack — Phase 3 Instructions (Projects — Basic)
Status: Revision 2 — owner-review draft awaiting explicit owner approval. Do not begin Phase 3 until the owner explicitly approves this file. Phase 0, Phase 1 and Phase 2 are approved.

Revision 2: incorporates the owner's settled decisions D1–D6 (screenshots excluded; task-project integration Interpretation A; project activity logging Interpretation B; project defaults and validation; comma-separated technologies normalization; two-submission Gemini review) and the required corrections: project detail route is /projects/:projectId everywhere; existing saved Task.projectId values must be explicitly tested as preserved; deleting a project preserves its tasks, all other task associations and activity, clearing only the deleted project's projectId references; and the Gemini design process is stated so Claude Code uses the global design command and never edits DESIGN.md directly (global scripts own DESIGN.md). No architecture, stack, schema or data-model change is introduced; screenshots are excluded and the date rule is input-schema-only.

Revision 1: initial owner-review draft based on TECHNICAL_PLAN.md section 14 (Phase 3 paragraph), FEATURES.md section 7 (My Projects) and DESIGN_BRIEF.md section 10 (Project Design), after a read-only inspection of the Phase 0–2 implementation.

Read before starting: docs/planning/PRODUCT.md, docs/planning/FEATURES.md (sections 7, 12 and 13), docs/planning/DESIGN_BRIEF.md (sections 10, 14, 15 and 16), docs/planning/TECHNICAL_PLAN.md (sections 5, 6, 11, 13, 14 and 16), the project CLAUDE.md, and the owner's global CLAUDE.md and WORKFLOW.md. Also re-read docs/LEARNING_NOTES.md's Phase 0, Phase 1 and Phase 2 sections and the existing Phase 0, Phase 1 and Phase 2 code before writing anything, so Phase 3 extends the existing implementation rather than duplicating or replacing it.

Approval gate: Do not begin Phase 3 until the owner has approved this file. Do not begin Phase 4 until Phase 3 is complete and the owner has approved the handoff.

1. Purpose and scope
Phase 3 is Projects — Basic, per TECHNICAL_PLAN.md section 14: "Project CRUD, status, technologies, repository and live links, calculated progress from assigned tasks and project page. Milestones are not included (Priority 2)."

Build:
- Store actions for Projects (create, edit, delete) in src/store/actions/projects.js, following the existing Phase 1/2 pure-action pattern and wired into createAppStore. No new store architecture.
- Project input validation in src/storage/schema.js using the existing Project entity fields. No schemaVersion change is required: the core Project fields already exist in Phase 0's schema, screenshots are excluded (D1), and the date-ordering rule is enforced in the input schema only, never the entity schema (D4).
- Project activity logging (D3): `project-created` on project creation and `project-completed` only on a status transition from a non-completed status to completed. Existing Phase 1/2 activity behavior is preserved.
- Project progress selector in src/lib/selectors.js, calculated from tasks assigned to the project.
- Activating the existing task-to-project relationship using Interpretation A (D2): optional Project dropdown in the shared task create/edit form; project displayed on task cards/details where appropriate; read-only assigned-tasks list on the Project page whose task entries link to /tasks; no task create/edit/complete/delete controls on the Project page; no project filter on /tasks; shared task form in Learning Details also supports project assignment.
- Real pages: My Projects (/projects) and the Project page (/projects/:projectId), replacing the Phase 1 placeholders. The project detail route is /projects/:projectId everywhere.
- Project delete cascade: deleting a project removes only the project and clears projectId only on tasks belonging to that deleted project; those tasks are preserved with all their other associations, and activity history is preserved (TECHNICAL_PLAN.md section 5; correction 3).
- Unit tests for project actions, validation, selectors, task-project links, existing saved Task.projectId preservation and cascades; Playwright tests for the new flows; a Phase 3 section in docs/LEARNING_NOTES.md.
- Captures and Gemini design/review according to D6 (two submissions per round: /projects and /projects/:projectId).

1.1 Existing functionality inspected (do not duplicate or replace)
- Project entity already exists in src/storage/schema.js: projectSchema has id, title, description, startDate (date-only), targetDate (nullable), status ('planned' | 'in-progress' | 'on-hold' | 'completed'), technologies (string[]), repoUrl (nullable string), liveUrl (nullable string), createdAt and updatedAt. It has no screenshots field and stays unchanged in Phase 3 (D1/D4). defaults.js creates projects: []. appDataSchema includes projects. findDanglingReferences in src/storage/integrity.js already reports missing task.projectId links.
- Task.projectId already exists in taskSchema as nullableId. It is inert in Phase 2: taskInputSchema intentionally excludes projectId; createTask sets projectId: null; updateTask preserves an existing projectId but does not accept it as an editable field; TaskFormModal shows a note when editing a task with saved projectId; TaskCard, TaskDetailsModal, taskHelpers and TasksPage do not display or filter by project. Phase 2 tests explicitly assert create projectId null and update projectId preservation; these tests will need intentional, documented updates when Phase 3 activates the relationship. Existing saved Task.projectId values must be preserved (explicit test requirement below).
- Routes /projects and /projects/:projectId already exist in src/app/routeConfig.js with titles "My Projects" and "Project" (parent "My Projects"). ProjectsPage.jsx and ProjectPage.jsx are Phase 1 placeholder pages. e2e/routes.mjs includes projects and project entries, and navigation tests expect the placeholder h1 "Project" for /projects/sample-project; keep the invalid-project state compatible or report an intentional test update.
- Shared components already available: Button, ButtonLink, Modal, ConfirmDialog, TextInput, TextAreaInput, SelectInput, DateInput, Checkbox, StatusBadge, CategoryPill, ProgressBar (supports emptyLabel; default is "No skills yet"), EmptyState, Toast/useToast, PageHeader, ThemeToggle. Design tokens live in src/styles/tokens.css.
- Existing pure-action, selector, validation, delete-cascade and delete-message patterns are in src/store/actions/, src/lib/selectors.js, src/storage/schema.js, src/lib/linkValidation.js, src/lib/validation.js, src/features/learning/deleteMessages.js and src/store/useAppStore.js. Existing delete actions for plans/skills/topics preserve task.projectId; there is no deleteProject action yet.
- Existing tests and tooling: Vitest unit tests, Playwright specs, capture-phase2.mjs/review-capture-phase2.mjs, playwright.config.js and package.json scripts.

1.2 Proposed Phase 3 changes (settled by D1–D6)
- New src/store/actions/projects.js (createProject, updateProject, deleteProject) and store methods in useAppStore.js.
- New projectInputSchema in schema.js; projectId support in taskInputSchema and task actions; project ownership check in linkValidation.js; activity.js constants for project-created/project-completed.
- New getProjectProgress selector in selectors.js.
- New project components under src/features/projects/ (ProjectFormModal, ProjectCard, read-only ProjectTaskList/task display helper, projectHelpers/display helpers and project delete-message helper) and real ProjectsPage/ProjectPage implementations.
- Task UI activation per D2: TaskFormModal project select (shared with Learning Details Add Task), project display in TaskCard/TaskDetailsModal/taskHelpers; TasksPage filters remain status/priority/plan only (no project filter).
- New deleteProject cascade and confirmation message.
- New Phase 3 tests, captures, review captures, documentation and learning notes.

1.3 Do not build in Phase 3
- Project screenshots in any form: no screenshot fields, uploads, storage, display or placeholders (D1). FEATURES.md section 7's optional screenshots line is deferred beyond Phase 3.
- Milestones, milestone deadlines, milestone UI/placeholders or milestone data. They are explicitly excluded by the Phase 3 paragraph and are Priority 2; DESIGN_BRIEF.md section 10's mention of milestones does not override this.
- Detailed project management beyond basic projects (milestones, milestone deadlines, completion tracking beyond calculated task progress, advanced project progress summaries, project analytics).
- Task creation, editing, completion or deletion controls on the Project page; any Add Task entry point on the Project page; any project filter on /tasks (D2). Task management remains on /tasks.
- Dashboard, Progress page/charts, Achievements, Recharts, weekly goal/weekly learning task selector (Phase 4/5).
- Reminder preferences, browser notifications, advanced reminder scheduling or any Priority 2/3 feature.
- Any new dependency, stack change, backend, database, authentication, deployment or paid service.
- Schema field changes, data-model changes or migrations: screenshots are excluded and the project date rule is input-schema-only (D4); projectSchema and taskSchema remain unchanged.
- Placeholder controls that do nothing, invented statistics, fake project data or misleading empty placeholders.
- Changes to Phase 0/1/2 functionality except the required task-project activation and project deletion/activity additions; any intentional test update must be explicit and reported.

2. Owner decisions (settled for Phase 3)
Carried over from earlier phases:
1. Project assignment deferral (Phase 2 Owner decision 1): projectId remains optional/nullable in the Task data model; project assignment UI was deferred to Phase 3. Phase 3 activates that relationship. Existing saved projectId values on tasks must be preserved, displayed and editable through the Phase 3 task UI.
2. Existing architecture and patterns remain approved: pure actions returning new data objects in src/store/actions/, methods on createAppStore, explicit subscription + adapter.save() + pagehide persistence, Zod schemas as the single source of truth, theme tokens, shared components, and delete-cascade/delete-message conventions.
3. Phase 3 is a new request: review round numbering restarts at 1, maximum three review rounds per request. Two submissions per round are used (D6).
4. Phase 0, Phase 1 and Phase 2 are approved and must remain working; do not regress their tests or behavior.

Phase 3 owner decisions (settled in Revision 2):
D1 — Project screenshots: Exclude screenshots entirely from Phase 3. No screenshot fields, uploads, storage, or display.
D2 — Task integration: Use Interpretation A:
- Add an optional Project dropdown to the existing task create/edit form.
- Display the associated project on task cards/details where appropriate.
- Add a read-only assigned-tasks list to the Project page.
- Task entries should link to the centralized /tasks page.
- No task creation, editing, completion, or deletion controls on the Project page.
- No project filter on /tasks.
- Ensure the shared task form used in Learning Details also supports project assignment.
D3 — Project activity logging: Use Interpretation B:
- Log `project-created` when a project is created.
- Log `project-completed` only when its status transitions from a non-completed status to `completed`.
- Do not log `project-completed` when a completed project is reverted to another status.
- Ordinary project edits and project deletion generate no project activity events.
- Preserve all existing Phase 1 and Phase 2 activity behavior.
D4 — Defaults and validation:
- `startDate` defaults to today.
- `targetDate` is optional.
- When supplied, `targetDate` must be on or after `startDate`.
- Enforce this date rule in the input schema only, never the entity schema.
- `repoUrl` and `liveUrl` are optional. Trim supplied values and store non-empty values without URL-format validation. Convert blank or whitespace-only values to `null`.
- Project status defaults to `planned`.
D5 — Technologies: Use a comma-separated text input.
- Trim individual entries.
- Remove empty entries.
- Deduplicate case-insensitively.
- Preserve the capitalization of the first occurrence.
D6 — Gemini review:
- Two submissions per round.
- Submission A: `/projects`.
- Submission B: `/projects/:projectId`.
- Use the same round number for both submissions.
- Follow the Phase 2 review pattern, with a maximum of three rounds.
- Use real project/task data.
- Approve the documented Playwright capture-script substitution where necessary.
- Record each submission and its verdict separately in `PLAN.md`.
- Do not add `/tasks` as a third Gemini submission.

3. Owner decision needed (resolved — none remaining)
All owner questions D1–D6 were settled by the owner in Revision 2 and are recorded in section 2. No unresolved owner decision remains for Phase 3. If a new conflict or ambiguity is discovered during implementation, stop and ask the owner before deciding it.

4. Rules and authority (unchanged from Phase 0, Phase 1 and Phase 2, with Phase 3 references)
1. The owner decides product scope, architecture, dependencies and phase approval.
2. Claude Code implements, tests and coordinates reviews only within the approved documents and owner decisions.
3. Gemini designs and reviews; it never edits project files.
4. Follow the global CLAUDE.md and WORKFLOW.md for workflow commands, quota checks, retries, verdicts, review rounds, safety and final reporting. Do not copy or modify those files or scripts.
5. Quota stop: when agy usage shows under 10% remaining, stop and ask the owner before continuing, rather than silently proceeding without Gemini.
6. The global scripts own DESIGN.md and any REVIEW.md they produce. Never create, edit or delete either file. Never assume REVIEW.md exists; check the PLAN.md round table, not a possibly-stale file, for the latest verdict.
7. PLAN.md is the record of phase tasks, decisions, deviations and review rounds. For Phase 3, add a new Phase 3 section rather than silently overwriting the Phase 0, Phase 1 or Phase 2 records; earlier history must remain readable.
8. Maximum of three review rounds per request. Phase 3 is a new request: round numbering restarts at 1. Each round has two page submissions (/projects and /projects/:projectId) treated as the same round; the maximum is three rounds overall for Phase 3. Record each submission and its verdict separately in PLAN.md (D6 and section 17).
9. No new dependencies, stack changes, backend, database, authentication, deployment, payments or paid services without the owner's approval. Recharts remains out of scope until Phase 4.
10. Preserve existing project files and their history. Do not delete or replace files wholesale. Phase 3 may add new source files and make focused changes only to the existing implementation, tests, README.md, PLAN.md, docs/LEARNING_NOTES.md, and the approved Phase 3 instruction file as required. Do not modify docs/planning/PRODUCT.md, docs/planning/FEATURES.md, docs/planning/DESIGN_BRIEF.md, docs/planning/TECHNICAL_PLAN.md, docs/planning/PHASE_0_INSTRUCTIONS.md, docs/planning/PHASE_1_INSTRUCTIONS.md, docs/planning/PHASE_2_INSTRUCTIONS.md, this instruction file, or either CLAUDE.md.
11. Do not claim a Gemini review or approval unless the real review ran and the global workflow's evidence supports the claim.
12. If instructions conflict or an ambiguity arises, stop and ask the owner; do not guess.
13. No secrets, API keys, passwords, personal data or .env files may be committed.
14. Do not regress Phase 0, Phase 1 or Phase 2. Running their unit and Playwright suites must still pass unless a listed Phase 3 change intentionally affects them (for example, task UI now shows/accepts projectId, or project placeholder pages become real). Any intentional test update must be listed explicitly in the report and PLAN.md; do not silently delete or weaken tests.
15. Preserve Phase 0–2 functionality. The only allowed changes to Phase 0–2 files are: wiring new Phase 3 actions into the store; extending task input/actions/validation/UI to activate projectId as specified in D2; adding project activity events per D3; additive project UI and delete-project cascade/message additions; and adding new shared imports/components. Any other change to completed functionality requires owner approval before editing.
16. Follow the Phase 1 file-size and readability principles: small files (around 200 lines or less), one clear job per file, plain JavaScript, named exports, short comments explaining why, and no dead code.
17. The public repository rule applies: never commit secrets, API keys, credentials, .env files or personal data.
18. No schema/data-model change or migration is allowed. D1 excludes screenshots, and D4's date rule is input-schema-only; projectSchema and taskSchema remain unchanged and schemaVersion stays 1.

5. Step 1 — Preflight
- Confirm the owner has approved Phase 0, Phase 1, Phase 2 and this Phase 3 file before proceeding. Confirm D1–D6 are recorded in this approved file.
- Confirm Git status and the Phase 2 commit (currently 3bc919b "complete Phase 2 Tasks and Resources" on top of 52648fb "complete Phase 1 Learning Core"; verify the actual state at the time). Do not begin with unexplained uncommitted implementation changes.
- Re-read the current state of src/storage/schema.js (projectSchema, taskSchema, taskInputSchema), src/storage/defaults.js, src/storage/integrity.js, src/lib/linkValidation.js, src/lib/selectors.js, src/lib/dates.js, src/lib/validation.js, src/store/useAppStore.js, src/store/actions/{plans,skills,topics,tasks,resources,activity}.js, src/features/tasks/{TasksPage,TaskCard,TaskDetailsModal,TaskFormModal,taskHelpers}, src/features/learning/{LearningDetailsPage,deleteMessages}, src/features/projects/{ProjectsPage,ProjectPage}, src/app/routeConfig.js and the shared components.
- Run the existing baseline once before changing anything: npm test (currently 20 files, 185 tests), npm run test:e2e (currently 83 tests), npm run lint and npm run build. Confirm they pass and report the actual counts.
- Inspect the global workflow scripts again (quota, design, review, shoot/review capture naming) and do not assume undocumented behavior. Note that the global review accepts only screenshots/desktop.png and screenshots/mobile.png and does not clear old images; inspect screenshots/ before every review.
- Check that Phase 0/1/2 captures and records are preserved and that captures/phase-3/ will be separate.
- Verify the current port situation before running Playwright (if an unrelated app occupies port 5173, use a SkillTrack dev server on another port via a temporary config outside the repo and record it; do not touch unrelated processes).

6. Step 2 — Store actions: Projects and task-project activation
Follow the Phase 1/2 action pattern exactly: inspect createAppStore and existing actions before writing anything. New actions are pure functions in src/store/actions/projects.js that receive current data, return a new data object and never touch DOM/localStorage; wire them as methods on createAppStore in useAppStore.js. The existing subscription + adapter.save() + pagehide persistence stays unchanged. No second store, middleware or persistence mechanism.

Projects (src/store/actions/projects.js):
- createProject(data, input, now) — validate with projectInputSchema (D4/D5); create an ID with lib/ids.js; set title, description, startDate, targetDate, status (default per D4), normalized technologies, repoUrl, liveUrl, createdAt: now, updatedAt: now; return new data. Log exactly one `project-created` activity entry (D3; section 14). Run assertNoDanglingReferences.
- updateProject(data, projectId, changes, now) — find the project or throw "Project not found."; accept editable fields title, description, startDate, targetDate, status, technologies, repoUrl, liveUrl; validate the whole merged project before returning; preserve id/createdAt; set updatedAt: now; reject unknown/invalid values without changing stored data. Status is manual (never derived from progress). Log `project-completed` only when previous status !== 'completed' and new status === 'completed' (D3; section 14). Ordinary edits and reverting a completed project to another status generate no activity events. Run assertNoDanglingReferences.
- deleteProject(data, projectId) — find project or throw; remove only the project; keep all tasks and clear ONLY their projectId when task.projectId === projectId; preserve each task's other associations (planId, skillId, topicId) and all other task fields; leave resources/plans/skills/topics unchanged; preserve all activity history unchanged; do not log project deletion (D3). Run assertNoDanglingReferences.
- Wire createProject/updateProject/deleteProject in useAppStore.js, returning the created project from createProject consistent with createPlan/createTask.

Task-project activation (required core of Phase 3, Interpretation A per D2):
- Add projectId support to the task input/action path: taskInputSchema accepts an optional nullable projectId; createTask accepts a projectId (null when none) and validates it; updateTask allows changing projectId and validates it; existing fields/status/completion behavior is preserved. Add project existence validation to src/lib/linkValidation.js (projectId must exist in data.projects; error on field projectId).
- Existing saved Task.projectId values must be preserved when Phase 3 activates project assignment (explicit test requirement; section 15 and 16). A task saved before Phase 3 with a valid projectId must load with that projectId, display its project, keep it on unrelated updates and be editable; the only automatic clearing is deleteProject for the deleted project's id.
- Existing Phase 2 task tests that assert projectId null on create and preservation on update must be intentionally updated for the new behavior and the changes reported; do not silently delete or weaken them.

7. Step 3 — Selectors and progress
- Add getProjectProgress(project, tasks) to src/lib/selectors.js (pure, calculated, never stored): consider tasks with task.projectId === project.id; if there are none, return null (the UI shows an honest empty state such as "No tasks yet", never 0%); otherwise return completed tasks divided by total assigned tasks as a whole percentage rounded consistently with getPlanProgress. All tasks assigned to the project count, including tasks that are also linked to a plan/skill/topic (TECHNICAL_PLAN.md section 6; do not apply the Phase 4 project-only weekly rule here).
- Project status is chosen by the user and is never derived from progress (TECHNICAL_PLAN.md section 6); do not add automatic status transitions.
- Do not implement weekly learning task selectors, weekly goal progress or weekly activity (Phase 4).
- Do not add a project filter to filterTasks or TasksPage (D2); existing status/priority/plan filters remain.
- Reuse getTodayString/addDays from src/lib/dates.js where needed; do not add a second date implementation.

8. Step 4 — Validation schemas and link ownership
- Add projectInputSchema to src/storage/schema.js for create/update input; reuse the existing Project entity fields and keep projectSchema as the source of truth (unchanged). Rules:
  - title: required, non-empty after trimming.
  - description: optional string, default ''.
  - startDate: required valid 'YYYY-MM-DD'; the create form defaults it to today using getTodayString() (D4).
  - targetDate: optional/nullable; blank becomes null; when supplied must be a valid 'YYYY-MM-DD' and on or after startDate (compare date-only strings; do not use new Date(dateString)). Enforce this ordering in projectInputSchema ONLY; never add it to projectSchema (D4) so previously saved data remains valid.
  - status: existing enum 'planned' | 'in-progress' | 'on-hold' | 'completed'; default 'planned' on create (D4).
  - technologies: input accepts the comma-separated string from the form (and normalized string arrays from actions/tests where needed) and normalizes it to a string array: split on commas, trim each entry, remove empty entries, deduplicate case-insensitively while preserving the capitalization of the first occurrence; stored as the normalized array (D5).
  - repoUrl/liveUrl: optional/nullable strings; trim supplied values; blank or whitespace-only becomes null; store non-empty values without URL-format validation (D4).
  - No screenshot field or validation (D1).
- Add projectId (optional nullable link) to taskInputSchema; it is independent of the plan/skill/topic hierarchy (a task may link to both a learning plan and a project, per existing taskSchema and TECHNICAL_PLAN section 6). Extend getLinkOwnershipErrors/assertLinkOwnership to verify projectId exists and return a clear inline error for an unknown project; keep plan/skill/topic ownership checks unchanged.
- Validate merged project/task updates before writing; rejected updates leave stored data unchanged and add no activity. Do not change projectSchema/taskSchema or add migrations (rule 18).

9. Step 5 — Shared components and project UI components
- Reuse the Phase 0–2 components and tokens: Modal for project create/edit dialogs; ConfirmDialog for every project delete; TextInput/TextAreaInput/SelectInput/DateInput for project fields; TextInput for the comma-separated technologies field with helper text explaining the comma-separated format; ProgressBar with emptyLabel="No tasks yet" for project progress; StatusBadge for the four project statuses with label/icon and semantic tokens (never colour alone; proposed mapping: planned neutral, in-progress primary, on-hold warning, completed success); EmptyState; Button/ButtonLink; Toast/useToast; PageHeader; keep external links safe (target/rel).
- Add project-specific components under src/features/projects/ (for example ProjectFormModal, ProjectCard, ProjectTaskList/project display helpers and project delete-message helper). Keep files small and plain; one main component per file with named exports; no new dependencies or raw colours.
- Do not add milestones components/placeholders, screenshot UI (D1), project task-management controls (D2), project filters on /tasks (D2), or project controls that do nothing.

10. Step 6 — My Projects page (/projects)
- Replace the Phase 1 placeholder in src/features/projects/ProjectsPage.jsx. Page header "My Projects" with a primary "New Project" action opening the project form modal.
- Display all projects as cards/list (clean card layout per DESIGN_BRIEF section 10): project name/title, description, status badge, progress bar from getProjectProgress (null -> honest "No tasks yet" empty state), relevant dates (start date and optional target date), technologies used, and edit/delete actions. Link the project title/card to /projects/:projectId. No invented statistics or fake project data.
- Empty state when there are no projects, with a create action. Delete uses ConfirmDialog with a message stating that the project is removed, its tasks are kept with only their project link cleared and their other associations preserved, and activity history is kept; if there are no tasks, keep the wording concise and honest. Show a toast after create/edit/delete.
- Project form modal (ProjectFormModal) fields: title (required), description, start date (default today via getTodayString()), target date (optional), status (default planned; select values Planned/In Progress/On Hold/Completed), technologies (comma-separated text input; helper text; normalized per D5), repository URL and live URL (optional; trimmed; blank -> null; no URL-format validation per D4). No screenshot field (D1). Validation is driven by projectInputSchema with inline messages. No milestones, no project screenshots, no project-task management (D2).
- Ensure responsive behavior at 1440px and 390px with no horizontal overflow.

11. Step 7 — Project page (/projects/:projectId)
- Replace the Phase 1 placeholder in src/features/projects/ProjectPage.jsx. Use useParams for projectId; the route is /projects/:projectId everywhere. If no project exists, show a clear not-found state (preserve the existing h1 "Project" / back-to-My-Projects behavior so Phase 0 navigation tests remain valid, and report any intentional test change).
- Valid project page: back link to My Projects; header with project title, status badge, description, dates, edit and delete actions (ConfirmDialog with cascade wording; delete navigates to /projects with a toast). Summary with ProgressBar from getProjectProgress (empty label "No tasks yet"), technologies list, repository URL and live URL as safe external links when present (target/rel; omit/hide if null).
- Read-only assigned-tasks list (D2): show the tasks assigned to this project (task.projectId === project.id) with meaningful existing task info (title, status, priority, due date/overdue/upcoming, learning link). Each task entry links to the centralized /tasks page. Do not add task creation, editing, completion or deletion controls on the Project page, no Add Task entry point there, and no task-details management duplication. The list uses a read-only project-task component, not the interactive TaskCard controls. No project filter is added to /tasks.
- Do not add a milestones section or placeholder (explicitly excluded) and no screenshots display (D1).
- Keep the existing route metadata/back path ("My Projects" parent); no new routes.

12. Step 8 — Task UI activation details (D2 Interpretation A)
- TaskFormModal: add optional Project select (None + all projects) with projectId prefill for create/edit; validate project existence via the shared validation; preserve/allow changing projectId on edit; remove the Phase 2 "Project assignment is managed in Phase 3 and is preserved here" note once implemented. Because the shared TaskFormModal is used on /tasks and by the Learning Details Add Task entry point, both places support project assignment.
- TaskCard, TaskDetailsModal and taskHelpers: display the associated project where appropriate (for example a separate "Project: <title>" badge/label) while keeping the existing plan/skill/topic display; keep accessible labels and status not by colour alone.
- TasksPage: keep existing filters status/priority/plan and sorting; do not add a project filter (D2). Project assignment is visible on task cards/details only.
- Project page: the read-only assigned-tasks list links to /tasks (D2); no task management controls there.
- Existing saved Task.projectId values must be preserved: add explicit tests that a saved task with a valid projectId keeps its association through load, unrelated task updates and UI display; do not clear it except when its project is deleted (or the user explicitly changes it).
- Update Phase 2 task tests and e2e flows for the intentional projectId behavior change; report exact updates rather than weakening tests.

13. Step 9 — Delete cascades and integrity
- Implement deleteProject as specified in Step 2: remove only the project; keep all tasks and preserve all their other associations (planId, skillId, topicId) and fields; clear projectId ONLY on tasks whose projectId equals the deleted project's id; leave tasks belonging to other projects unchanged; remove no resources, plans, skills, topics or activity entries; log no project-deleted event (D3). Run assertNoDanglingReferences and test findDanglingReferences returns no missing/mismatched links.
- Existing deletePlan/deleteSkill/deleteTopic cascades already preserve task.projectId; confirm with tests that deleting a plan/skill/topic does not clear or alter projectId and that project progress/task links remain valid.
- Add a project delete message helper (for example src/features/projects/deleteMessages.js or an extension of existing delete-message conventions) stating what is removed and what is kept (project removed; tasks kept with only their project link cleared and other associations preserved; activity history kept). Use it from both list and project page ConfirmDialogs. Preserve existing Phase 1/2 delete wording and tests.
- No schema migration is required; projectSchema/taskSchema and schemaVersion stay unchanged.

14. Step 10 — Activity logging (D3 Interpretation B, exact)
Add exactly these project events to src/store/actions/activity.js constants and the project actions; keep all Phase 1/2 events unchanged. Labels are plain text and use the existing logActivity helper.
Logged events:
- project-created: logged exactly once when createProject succeeds. type 'project-created', entityType 'project', entityId = new project id, label 'Created project: <project title>', timestamp = now. This is the only project event on creation (even if the created input status is 'completed', creation is not a status transition and does not also log project-completed).
- project-completed: logged exactly once when updateProject changes status from any non-completed status ('planned', 'in-progress' or 'on-hold') to 'completed'. type 'project-completed', entityType 'project', entityId = project id, label 'Completed project: <project title>', timestamp = now.
Explicitly NOT logged:
- reverting a completed project to another status (project-completed is not logged);
- status changes between non-completed statuses (no event);
- ordinary project edits (title, description, dates, technologies, repoUrl, liveUrl, or status changes not to completed);
- project deletion and the task projectId clearing performed by deleteProject;
- any task/resource/plan/skill/topic events beyond the existing approved Phase 1/2 rules.
A failed validation or rejected update adds no activity. Activity entries are preserved unchanged after project deletion. Phase 1 events (plan-created, skill-completed, topic-completed) and Phase 2 events (task-created, task-completed, resource-completed) remain exactly as approved.

15. Step 11 — Unit tests (Vitest)
Add tests alongside new code using the existing fake-storage/action/selector patterns. Cover at minimum:
- Project input validation: required title trimmed; optional description; valid/invalid startDate; startDate default behavior in the form; optional targetDate blank -> null; targetDate < startDate rejected and targetDate == startDate accepted using date-only string comparison; confirm this rule lives in projectInputSchema only and projectSchema entity validation is unchanged (no refinement added); status enum and default 'planned'; technologies comma parsing/trim/remove empties/case-insensitive dedupe preserving first capitalization; repoUrl/liveUrl trimming, blank/whitespace -> null, non-empty stored without URL-format validation; no screenshot field.
- Project actions: create/update/delete; merged update validation; createdAt/updatedAt behavior; manual status transitions; unknown project throws; deleteProject clears ONLY matching task.projectId, preserves tasks and all their other associations/fields, leaves tasks of other projects unchanged, leaves resources/plans/skills/topics/activity unchanged, no dangling references; assertNoDanglingReferences/findDanglingReferences clean after each action.
- Project activity logging: createProject logs exactly one project-created with the expected label; updateProject logs project-completed only on non-completed -> completed; no log on completed -> non-completed; no log on edits, non-completed status changes, or deletion; existing Phase 1/2 event tests unchanged.
- Project progress selector: no tasks -> null; zero completed -> 0%; some completed -> correct rounded percentage; all completed -> 100%; tasks from other projects excluded; tasks linked to both a plan and a project still count; no weekly selector tests.
- Task-project activation: taskInputSchema accepts optional projectId; createTask stores selected projectId or null; updateTask can change projectId and validates it; unknown project rejected; plan/skill/topic hierarchy unchanged; explicit test that an existing saved task with a valid projectId keeps that association through load/unrelated update and display data (and is not cleared except by deleteProject or explicit change); existing Phase 2 task tests updated intentionally and reported.
- Delete messages: project removal/keep wording with and without tasks; existing plan/skill/topic wording unchanged.
- Store integration: project actions persist through createAppStore + fake storage and reload; newer-version protection still holds with project/task actions; existing Phase 0/1/2 store/unit suites pass with any intentional task projectId test updates explicitly reported.
- Do not add tests for screenshots, milestones, project filter, project-page task controls, weekly goal/selector, Dashboard, Progress charts or Achievements.

16. Step 12 — Playwright tests
Add real-browser tests (Chromium, existing Playwright config) and keep Phase 0/1/2 suites passing. Cover at minimum:
- My Projects: empty state; create project via dialog with inline validation errors (including targetDate before startDate, missing title) and valid save; default status planned and default startDate today; technologies comma input normalization (trim/empty/dedupe/capitalization); repo/live URL blank -> null and no URL-format rejection; edit and delete with ConfirmDialog wording; persistence after reload; project card fields (title, description, status, progress, dates, technologies, links); progress shows honest "No tasks yet" empty state when no tasks; no screenshot or milestone controls exist.
- Project page: valid project displays details, status, progress, technologies, safe repository/live links; edit/delete actions; invalid projectId (/projects/nonexistent) shows clear not-found state while preserving compatible h1 behavior; delete navigates/keeps tasks with only projectId cleared; assigned-tasks list is read-only, entries link to /tasks, and no task create/edit/complete/delete controls or Add Task entry point exist on the Project page; no project filter on /tasks; no console errors or horizontal overflow at 1440px/390px in Light and Dark.
- Task-project activation: create/edit a task with a project via the shared TaskFormModal on /tasks and via the Learning Details Add Task entry point; project assignment persists and is displayed in task cards/details and on the Project page read-only task list; existing saved Task.projectId seeded data is preserved and displayed; completing/deleting/reassigning tasks updates project progress correctly; TasksPage still has only status/priority/plan filters; existing task flows continue to work.
- Delete cascade in UI: deleting a project removes it from the list and keeps its tasks on /tasks with projectId cleared and plan/skill/topic associations and activity history preserved; deleting a task/resource/plan/skill/topic continues to work; project progress updates where applicable.
- Phase 0/1/2 e2e tests (navigation, theme, drawer, storage, learning, roadmaps, tasks, resources, layout) still pass; report any intentional update explicitly (for example project placeholder h1 behavior or task projectId UI changes).
- No weekly goal, Dashboard, Progress chart, Achievements, milestones, screenshots or other Phase 4/5 flows.

17. Step 13 — Captures and Gemini review
- Full captures: capture every route with real Phase 3 content at 1440px and 390px in Light and Dark into captures/phase-3/ (separate from screenshots/), using real UI-created projects and tasks (project with technologies, repo/live links, assigned tasks, completed/pending tasks and calculated progress). Preserve Phase 0/1/2 captures.
- Gemini design process (global workflow): first run the quota check (`agy usage`); stop and ask the owner if under 10% remains. Add a new Phase 3 section to PLAN.md with the full DESIGN_BRIEF.md text and the Phase 3 design task. Run the global design command (`node C:\Users\ADMIN\.claude\workflow\bin\agy-run.mjs design --plan PLAN.md --out DESIGN.md ...`) so the global script, not Claude Code, creates/writes DESIGN.md. Claude Code must not create, edit, rewrite or delete DESIGN.md; it reads the generated DESIGN.md and implements it. Do not manually write a substitute DESIGN.md.
- Gemini review (D6): two submissions per review round, using the Phase 2 review pattern with a maximum of three rounds overall. Submission A is /projects at 1440px and 390px in the default System theme (Light-resolved); Submission B is /projects/:projectId at 1440px and 390px with real project/task data, including the read-only assigned-tasks list and calculated progress. Use the same --round N and --max 3 for both submissions in the same round; corresponding submissions A and B in round N are one round; maximum is three rounds (rounds 1, 2, 3) for Phase 3 overall. Do not add /tasks as a third Gemini submission.
  - Before every submission inspect screenshots/ and ensure it contains only the intended current desktop.png and mobile.png for that page; never assume the global script clears old images; never send captures/ to the review script.
  - Record each submission and its verdict separately in PLAN.md (for example round 1A and round 1B rows), including the actual RESULT printed, whether a new REVIEW.md was produced and the evidence stamp. Never write or edit REVIEW.md; each submission overwrites the single REVIEW.md output, so the PLAN.md record and final report must carry both submission verdicts.
  - A round is complete when both submissions have been reviewed. If either submission returns CHANGES_REQUESTED, fix every numbered item for the affected page(s), record any declined items with reasons under Deviations, refresh the full captures and review images, and run round N+1 with both page submissions A and B following the same process. After round 3, stop and report what remains open. Follow the global workflow for UNPARSEABLE, UNAVAILABLE and ERROR handling for each submission (UNPARSEABLE is not approval; re-run that submission once as the global workflow requires; UNAVAILABLE/ERROR retry at most once then report honestly). Do not claim overall Phase 3 approval unless both latest submissions are APPROVED with the REVIEWED_BY: agy stamp; if either submission is not APPROVED, the overall Phase 3 review status is not APPROVED and the final report must state the exact per-submission results.
  - Use the project Playwright capture-script substitution where necessary because global shoot.mjs starts from empty storage; record the exact script and reproducible setup steps in PLAN.md (as done for Phase 2). Each submission must leave only desktop.png and mobile.png in screenshots/ before the review command runs. Reproducible setup should create real data through the UI: one or more projects with technologies, dates, repo/live links, tasks assigned to them (pending/completed) and calculated progress. For Submission B use /projects/:projectId.
- Report honestly that the visual review is limited to the two submitted images per submission and does not approve every page, theme, dialog, interaction or storage state.

18. Step 14 — Documentation
- Update README.md: real /projects and /projects/:projectId pages, project features, task-project assignment, any new capture scripts/commands, and Phase 3 status; replace outdated status lines rather than adding contradictions.
- Add a new Phase 3 section to PLAN.md (do not overwrite Phase 0/1/2 history): Phase 3 checklist, design/review status, a round table recording each submission (A and B) and its verdict separately per round, deviations, open items, commands/results and capture details.
- Add a Phase 3 section to docs/LEARNING_NOTES.md in the learner-friendly style of Phase 0–2: explain project actions/validation, technologies normalization, getProjectProgress, task-project activation, project activity events, delete cascade, project pages, and how they connect to the store.
- Do not create or edit DESIGN.md or REVIEW.md; the global scripts own them.

19. Step 15 — Final verification and handoff
Run and report: lint; unit tests (count and confirm Phase 0/1/2 tests still pass); Playwright tests (count and confirm Phase 0/1/2 tests still pass); production build; captures; storage safety checks; task/project dialog and mobile drawer accessibility checks; mobile/desktop overflow checks; Gemini design/review outcomes per submission with required status values and whether a new REVIEW.md was produced; confirmation that no Phase 4+ feature (screenshots, milestones, Dashboard, Progress charts, Achievements, weekly goal/selector) was built.
The handoff must include the same ten items Phase 0–2 used: what was implemented; files/folders created or changed; commands run and results; test/lint/build results; capture locations and coverage; Gemini design and latest review outcome (including per-submission verdicts and whether REVIEW.md was produced); known limitations/outstanding issues; confirmation that no Phase 4+ feature was built; deviations; and a request for owner review and approval. Do not start Phase 4 until the owner explicitly approves Phase 3.

Definition of Done
Phase 3 is complete only when D1–D6 are implemented as settled in Revision 2 (screenshots excluded; task integration Interpretation A; project activity logging Interpretation B; defaults/validation; technologies normalization; two-submission review), basic Project CRUD, status, technologies, repository/live links, calculated progress from assigned tasks and the Project page (/projects/:projectId) are fully usable; task-to-project assignment is activated per D2 and existing saved Task.projectId values are explicitly tested as preserved; deleting a project removes only the project, clears only its tasks' projectId, preserves tasks with all other associations and activity history, and leaves no dangling references; project activity events match D3 exactly; Phase 0/1/2 behavior and tests remain passing (with any intentional test updates explicitly reported); all new tests, lint and build pass; captures are taken under captures/phase-3/; the two-submission Gemini review process is completed or its skip/unavailable/error outcome is honestly recorded per submission; documentation and learning notes are updated; and the owner has received the handoff. Owner approval is a separate required gate.

20. Required final status values
Report the actual latest Gemini outcome for each of the two submissions (/projects and /projects/:projectId) using the global workflow's terminology: APPROVED, CHANGES_REQUESTED, UNPARSEABLE, UNAVAILABLE, ERROR, or SKIPPED_BY_OWNER, together with the round number of each submission. Also state the overall Phase 3 review status: APPROVED only when both latest submissions are APPROVED; otherwise report the exact non-approved result(s) for the outstanding submission(s). UNPARSEABLE, UNAVAILABLE, ERROR and SKIPPED_BY_OWNER are not approvals.

21. File structure additions and focused changes (indicative)
- src/store/actions/projects.js (new), src/store/useAppStore.js (wire create/update/delete project).
- src/storage/schema.js (projectInputSchema with D4/D5 rules; taskInputSchema projectId support; projectSchema/taskSchema unchanged; no schemaVersion change); src/lib/linkValidation.js (project ownership).
- src/store/actions/activity.js (project-created, project-completed per D3).
- src/lib/selectors.js (getProjectProgress; no project filter in filterTasks).
- src/features/projects/: replace ProjectsPage.jsx and ProjectPage.jsx; add ProjectFormModal.jsx, ProjectCard.jsx, read-only ProjectTaskList/projectHelpers/display helpers and project delete-message helper.
- src/features/tasks/: TaskFormModal.jsx, TaskCard.jsx, TaskDetailsModal.jsx, taskHelpers.js (project select/display activation per D2; TasksPage filters remain status/priority/plan only).
- Tests: new project unit tests next to code; updated task tests where projectId activation intentionally changes behavior; new Playwright specs/helpers; capture/review scripts for Phase 3 under e2e/; captures/phase-3/ (new); README/PLAN/LEARNING_NOTES updates. Do not edit DESIGN.md or REVIEW.md.

22. Code principles reminder
Keep files small and responsibilities separate (components render, actions compute new data, selectors calculate, adapter persists). Use named exports and plain functions. Comment the why, not the what. Do not add dead code or unimplemented future controls. Use existing theme tokens and shared components; no arbitrary colours. Write learner-friendly explanations in docs/LEARNING_NOTES.md.

23. Conflicts and gaps found in the approved documents and their resolutions
- FEATURES.md section 7 lists optional project screenshots, but the approved Project entity/schema has no screenshot field and Phase 3 prohibits schema changes. Resolved by D1: screenshots excluded entirely; no screenshot field, upload, storage or display; the FEATURES line is deferred beyond Phase 3.
- DESIGN_BRIEF.md section 10 says project details should organize milestones, tasks and links into sections, while TECHNICAL_PLAN.md Phase 3 explicitly excludes milestones (Priority 2). Resolved by explicit Phase 3 scope: no milestones section or placeholder.
- FEATURES.md section 7 places "Project-specific tasks" under later detailed project management, while Phase 3 activates task-to-project assignment and DESIGN_BRIEF mentions tasks in project details. Resolved by D2 Interpretation A: Project page has a read-only assigned-tasks list linking to /tasks; no task controls there; no project filter on /tasks; shared task form supports project assignment.
- Phase 2's exact activity event list has no project events; Phase 3 documents did not define them. Resolved by D3 Interpretation B: project-created and project-completed (transition to completed only); ordinary edits/deletion not logged.
- The approved documents did not settle project date ordering/defaults, URL validation, status default or technologies input. Resolved by D4 (startDate default today; optional targetDate with input-only targetDate >= startDate rule; repo/live URLs trimmed with blank -> null and no format validation; status default planned) and D5 (comma-separated technologies with trim/empty removal/case-insensitive dedupe preserving first capitalization).
- Phase 3 review pages, submissions and capture substitution were not specified. Resolved by D6: two submissions per round (/projects as A, /projects/:projectId as B), same round number, Phase 2 pattern max 3 rounds, real project/task data, approved Playwright capture-script substitution, per-submission verdicts in PLAN.md, no /tasks submission.
- Phase 2 code deliberately kept Task.projectId inert; Phase 3 activation intentionally edits task schema input, actions, link validation, TaskFormModal, TaskCard/TaskDetailsModal/taskHelpers and task tests. Existing saved Task.projectId values must be preserved and explicitly tested; intentional test updates must be reported.
- Existing projectSchema has no cross-field date ordering refinement; adding one to the entity schema could affect previously saved data. Resolved by D4: enforce the ordering only in projectInputSchema; never in projectSchema.
- Existing ProgressBar default empty label is "No skills yet"; project UI passes emptyLabel="No tasks yet" rather than changing shared behavior. Existing getPlanProgress rounding convention (whole percentage) is used for getProjectProgress.

No unresolved contradictions remain in Revision 2. If a new conflict appears during implementation, stop and ask the owner before proceeding.
