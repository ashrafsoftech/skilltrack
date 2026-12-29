SkillTrack — Phase 2 Instructions (Tasks and Resources)
Status: Revision 2 — owner-review draft awaiting explicit owner approval. Do not begin Phase 2 until the owner explicitly approves this file. Phase 0 and Phase 1 are approved.

Revision 2: incorporates the owner's decisions on the five open questions from Revision 1 (Phase 1 delete-cascade exception, Add Task entry point in Learning Details, recommended-resource category matching, two-submission Gemini review with paired round numbering, and the upcoming-task boundary) and resolves the related wording throughout. No architecture, stack or approved-data-model change is introduced.

Revision 1: recorded the owner's seven Phase 2 decisions (project assignment, where resources are managed, activity logging events, task dialogs, recommended resources, weekly task selector deferral, and Gemini review screenshots) and identified the remaining questions for owner confirmation.

Read before starting: docs/planning/PRODUCT.md, docs/planning/FEATURES.md (sections 4, 5, 6, 12 and 13), docs/planning/DESIGN_BRIEF.md (sections 9, 14, 15 and 16), docs/planning/TECHNICAL_PLAN.md (sections 5, 6, 7, 8, 11, 13, 14 and 16), the project CLAUDE.md, and the owner's global CLAUDE.md and WORKFLOW.md. Also re-read docs/LEARNING_NOTES.md's Phase 0 and Phase 1 sections and the existing Phase 0 and Phase 1 code before writing anything, so Phase 2 extends them rather than duplicating them.

Approval gate: Do not begin Phase 2 until the owner has approved this file. Do not begin Phase 3 until Phase 2 is complete and the owner has approved the handoff.

1. Purpose and scope
Phase 2 is Tasks and Resources, per TECHNICAL_PLAN.md section 14: Task CRUD, completion, due dates, priority, assignment to plans, skills and topics (project assignment is deferred — see Owner decision 1), filtering and sorting, and in-app upcoming and overdue indicators. Resource CRUD, links to plans, skills and topics, saved/completed status, and curated recommended resources. Phase 2 also adds the owner-approved Add Task entry point within Learning Details (see Owner decision 9).

Build:

- Store actions for Tasks and Resources (create, edit, delete, complete/toggle) following the existing Phase 1 action pattern: pure functions in src/store/actions/ wired as methods inside createAppStore. No new store architecture and no persistence middleware.
- Task selectors and date helpers for overdue and upcoming tasks in src/lib/selectors.js and src/lib/dates.js. Do not build the weekly task selector (Owner decision 6).
- Input validation schemas in src/storage/schema.js for tasks and resources, reusing the existing Task and Resource entities and the existing link hierarchy rules. No schemaVersion change or migration is expected because Task and Resource fields already exist in Phase 0's schema.
- The owner-approved, narrowly scoped delete-cascade extension to Phase 1 actions: deleting a plan, skill or topic must also remove its resources and clear task links exactly as TECHNICAL_PLAN.md section 5 requires (section 10.3 below). Preserve all other Phase 1 behavior and existing Phase 1 confirmation wording when no tasks/resources are affected (Owner decision 8).
- A real My Tasks page (/tasks) replacing the Phase 1 placeholder: task list, completion, filters, sort, overdue/upcoming indicators, and task creation, editing and detail dialogs (Owner decision 4).
- Resource management inside Learning Details (/learning/:planId): add, edit, delete, link resources to the plan, a skill or a topic, mark saved/completed, and open an external resource link (Owner decision 2). No new route is added.
- An Add Task entry point inside Learning Details: an action pre-linked to the current plan and optionally the selected skill/topic, opening the shared task creation dialog. The full task-management interface remains on /tasks; do not duplicate task-management functionality (Owner decision 9).
- Recommended resources in src/data/recommendedResources.js (frozen, read-only curated data) displayed in Learning Details, using approved category matching between Frontend, Backend and Design plans and recommendations, with an honest empty state when there are no matches; recommendations stay read-only with no Add to My Resources action (Owner decision 10).
- Activity log entries for the exact new events defined in section 8 (Owner decision 3), reusing the existing Activity entity and logActivity helper.
- Reuse the Phase 1 shared components wherever appropriate: Modal, ConfirmDialog, Button/ButtonLink, TextInput, TextAreaInput, SelectInput, DateInput, Checkbox, StatusBadge, CategoryPill, EmptyState, Toast/useToast and PageHeader. Add only task-specific or resource-specific components where the existing ones do not fit.
- Unit tests for the new actions, selectors, validation, logging and cascades; Playwright tests for the new flows; and a Phase 2 section in docs/LEARNING_NOTES.md.

Do not build in Phase 2 (these remain later phases, per TECHNICAL_PLAN.md section 14 and FEATURES.md section 13's priority list):

- Projects: no project creation, editing, listing, project page, project status or project progress. Do not add project assignment UI, project filters, project badges or project entry points (Owner decision 1; project CRUD and project assignment UI belong to Phase 3).
- Dashboard, Progress page, Achievements, or any charts. Recharts remains out of scope until Phase 4.
- Weekly learning task selector, weekly goal progress, weekly activity or the Monday–Sunday weekly calculation in another form (Owner decision 6). getWeekRange stays as the existing Phase 0 helper; do not build weekly task selectors or weekly goal UI in Phase 2.
- Reminder preferences, browser notifications, advanced reminder scheduling or any Priority 2/3 feature. Only in-app overdue and upcoming indicators are Phase 2.
- Any resource route such as /resources. Resource management lives within Learning Details only (Owner decision 2).
- Project assignment fields in task forms (Owner decision 1).
- A duplicate task-management interface inside Learning Details: only the Add Task entry point and its shared creation dialog are added there; no task list, task filters, task edit/delete controls or task details management is duplicated from /tasks (Owner decision 9).
- Placeholder controls that look functional, invented statistics, or fake data.
- Any new dependency, stack change, backend, database, authentication, deployment or paid service.

Owner decisions (settled for Phase 2, Revision 1):
1. Project assignment: Keep projectId optional (nullable) in the task data model, but defer project assignment UI until Phase 3 when project management exists. Do not introduce project functionality into Phase 2.
2. Resource management: Manage resources within Learning Details, allowing resources to be associated with learning plans, skills and topics.
3. Activity logging: Define explicit events for task creation, task completion and resource completion. Specify exactly what is logged and what is excluded.
4. Task details: Use dialogs for task creation, editing and viewing details. Ensure they work on desktop and mobile.
5. Recommended resources: Display relevant recommended resources within Learning Details.
6. Weekly task selector: Defer this functionality until Phase 4. Do not introduce future-phase functionality into Phase 2.
7. Gemini review: Plan appropriate review screenshots covering the Tasks interface and resource management. Use real application data and record reproducible capture steps.

Owner decisions (settled for Phase 2, Revision 2):
8. Delete cascades: APPROVED. Allow the narrowly scoped extension of Phase 1 delete actions to remove associated resources and clear task links as specified. Preserve existing Phase 1 behavior and confirmation wording when no tasks/resources are affected.
9. Tasks inside Learning Details: INCLUDE. Add an Add Task entry point within Learning Details, pre-linked to the current plan and optionally the selected skill/topic. The full task-management interface remains on /tasks. Do not duplicate task management functionality.
10. Recommended resources: APPROVED. Use category matching between Frontend, Backend and Design plans and recommendations. Show an honest empty state when there are no matches. Keep recommendations read-only. Do not add an Add to My Resources action.
11. Gemini review: APPROVED. Use two separate page submissions: /tasks and Learning Details resource management. Treat corresponding submissions as the same review round, with a maximum of three rounds for Phase 2 overall. Record each submission and its verdict separately.
12. Upcoming-task boundary: APPROVED. Today through today + 7 days inclusive is upcoming. Earlier dates are overdue if pending. Completed tasks are neither.

All open questions from Revision 1 are resolved in section 19. There are no remaining owner decisions pending in this Revision 2 draft.

2. Rules and authority (unchanged from Phase 0 and Phase 1, with Phase 2 review-round clarification)
1. The owner decides product scope, architecture, dependencies and phase approval.
2. Claude Code implements, tests and coordinates reviews only within the approved documents.
3. Gemini designs and reviews; it never edits project files.
4. Follow the global CLAUDE.md and WORKFLOW.md for workflow commands, quota checks, retries, verdicts, review rounds, safety and final reporting. Do not copy or modify those files or scripts.
5. Quota stop: when agy usage shows under 10% remaining, stop and ask the owner before continuing, rather than silently proceeding without Gemini.
6. The global scripts own DESIGN.md and any REVIEW.md they produce. Never create, edit or delete either file. Never assume REVIEW.md exists; check the PLAN.md round table, not a possibly-stale file, for the latest verdict.
7. PLAN.md is the record of phase tasks, decisions, deviations and review rounds. For Phase 2, add a new Phase 2 section rather than silently overwriting the Phase 1 or Phase 0 records; earlier history must remain readable.
8. Maximum of three review rounds per request. Phase 2 is a new request: round numbering restarts at 1. For Phase 2, each round has two page submissions (/tasks and Learning Details resource management) treated as the same round; the maximum is three rounds overall for Phase 2. Record each submission and its verdict separately in PLAN.md (section 13).
9. No new dependencies, stack changes, backend, database, authentication, deployment, payments or paid services without the owner's approval.
10. Preserve existing project files and their history. Do not delete or replace files wholesale. Phase 2 may add new source files and make focused changes only to the existing implementation, tests, README.md, PLAN.md, and docs/LEARNING_NOTES.md where the steps below explicitly require them. Do not modify docs/planning/PRODUCT.md, docs/planning/FEATURES.md, docs/planning/DESIGN_BRIEF.md, docs/planning/TECHNICAL_PLAN.md, docs/planning/PHASE_0_INSTRUCTIONS.md, docs/planning/PHASE_1_INSTRUCTIONS.md, docs/planning/PHASE_2_INSTRUCTIONS.md (this file), or either CLAUDE.md.
11. Do not claim a Gemini review or approval unless the real review ran and the global workflow's evidence supports the claim.
12. If instructions conflict, stop and ask the owner.
13. No secrets, API keys, passwords, personal data or .env files may be committed.
14. Do not regress Phase 0 or Phase 1. Running the Phase 0 and Phase 1 unit and Playwright suites must still pass unless a listed Phase 2 change intentionally affects them, and any such change must be listed explicitly in the report and PLAN.md. Do not silently delete or weaken a Phase 0 or Phase 1 test.
15. Preserve Phase 1 functionality and do not modify completed Phase 1 behavior except for the owner-approved, narrowly scoped delete-cascade extension (Owner decision 8). The only allowed changes to Phase 1 files are: wiring new Phase 2 actions into the store; the approved delete-cascade extension in plans/skills/topics actions and their confirmation messages when tasks/resources exist; additive resources, recommended-resources and Add Task entry point UI in LearningDetailsPage; and adding new shared imports/components. Preserve existing Phase 1 behavior and confirmation wording when no tasks/resources are affected. Any other change to Phase 1 functionality requires owner approval before editing.
16. Follow the Phase 1 file-size and readability principles: aim for small files (around 200 lines or less), one clear job per file, plain JavaScript, named exports, short comments explaining why, and no dead code.
17. The public repository rule applies: never commit secrets, API keys, credentials, .env files or personal data.

3. Step 1 — Preflight
- Confirm the owner has approved Phase 0, Phase 1 and this Phase 2 file before proceeding.
- Confirm Git status, the Phase 1 commit and the current Phase 2 branch state; do not begin work with unexplained uncommitted implementation changes.
- Re-read the current state of src/ (especially src/store/useAppStore.js, src/store/actions/, src/storage/schema.js, src/storage/integrity.js, src/lib/selectors.js, src/lib/dates.js, src/features/learning/LearningDetailsPage.jsx, src/features/learning/deleteMessages.js, src/features/tasks/TasksPage.jsx and src/app/routeConfig.js) so new work matches existing patterns.
- Run the full existing baseline once before changing anything: npm test, npm run test:e2e, npm run lint and npm run build. Confirm the Phase 0 and Phase 1 suites pass (currently 155 unit tests and 70 Playwright tests).
- Inspect the global workflow scripts again (quota, design, review, shoot/review capture naming) and do not assume undocumented behavior. Note that the global review accepts only screenshots/desktop.png and screenshots/mobile.png and does not clear old images; inspect the screenshots/ folder before every submission.
- Check that the Phase 0 and Phase 1 captures/records are preserved and that captures/phase-2/ will be separate.

4. Step 2 — Store actions: Tasks, Resources and Activity
Follow the Phase 1 action pattern exactly: inspect createAppStore and the existing actions before writing anything. New actions are plain functions in src/store/actions/tasks.js and src/store/actions/resources.js that receive the current data, compute and return a new data object, and never touch the DOM or localStorage. Wire them as methods on the store in useAppStore.js; the existing subscription + adapter.save() + page-close save mechanism (unchanged since Phase 0) persists them. Do not add a second store, middleware or persistence mechanism.

Tasks (src/store/actions/tasks.js):

- createTask(data, input, now) — input fields: title, description, dueDate (optional/nullable), priority ('low' | 'medium' | 'high'), planId, skillId, topicId (all optional/nullable links). Validate with the Phase 2 Zod schemas (section 6) and validate link consistency (section 6). Create an ID with lib/ids.js, set status: 'pending', completedAt: null, createdAt: now, projectId: null, store the trimmed values and return new data. Log exactly one task-created activity entry (section 8). This action is used from both the /tasks task creation dialog and the Learning Details Add Task entry point; task-created is logged once per created task regardless of entry point.
- updateTask(data, taskId, changes, now) — allow editing title, description, dueDate, priority, planId, skillId, topicId only. Ignore or reject status, completedAt, projectId, id and createdAt changes; the user changes status through toggleTaskComplete and projectId is not a Phase 2 UI field. Validate the whole merged task before returning; a rejected update must leave the stored task and all other data unchanged. Preserve the existing projectId on a task if the saved data already has one, and preserve status/completedAt/createdAt. Do not log activity on edits.
- deleteTask(data, taskId) — remove only the task. Keep activity entries unchanged. Do not log a delete event.
- toggleTaskComplete(data, taskId, now) — if the task is pending, set status: 'completed' and completedAt: now, and log task-completed. If it is completed, set status: 'pending' and completedAt: null, and do not log activity. Preserve all other fields. Validate and throw a clear error for an unknown task.

Resources (src/store/actions/resources.js):

- createResource(data, input, now) — input fields: title, type ('video' | 'article' | 'documentation' | 'tutorial' | 'note'), url (nullable; required except for notes), description (optional string), planId (the current plan in the Phase 2 UI), skillId and topicId (optional/nullable links). Create with status: 'saved', createdAt: now. Validate the URL rule and link hierarchy/consistency (section 6). Do not log activity on resource creation.
- updateResource(data, resourceId, changes) — allow editing title, type, url, description, skillId and topicId only. The planId association is set when the resource is created from the current Learning Details plan and is not moved to another plan in the Phase 2 UI. Ignore or reject status, createdAt, id and planId changes; status changes go through toggleResourceComplete. Validate the whole merged resource before returning; rejected updates must leave stored data unchanged. Do not log activity on edits.
- deleteResource(data, resourceId) — remove only the resource. Keep activity entries unchanged. Do not log a delete event.
- toggleResourceComplete(data, resourceId, now) — if the resource is saved, set status: 'completed' and log resource-completed; if it is completed, set status: 'saved' and do not log activity. Do not add a completedAt field to Resource because the approved Resource entity has none.

Resource and task link validation:
- The existing entity schemas enforce that topicId requires skillId and skillId requires planId. Actions must also verify that referenced planId, skillId and topicId records exist and that the skill belongs to that plan and the topic belongs to that skill. Reject an action with a clear error and return no changed data for an invalid combination; the form shows the matching inline error.
- When the form's parent link changes (for example plan changes), clear dependent child fields in the form before submission; the action still validates the final combination. The Learning Details Add Task entry point pre-sets planId to the current plan and may pre-set a skillId/topicId from the invoking context; the dialog still validates and submits the final combination through createTask.
- Run assertNoDanglingReferences(data) after every action that changes data, as Phase 1 does.

Activity (src/store/actions/activity.js):
- Extend ACTIVITY_TYPES with TASK_CREATED: 'task-created', TASK_COMPLETED: 'task-completed' and RESOURCE_COMPLETED: 'resource-completed'. Keep the Phase 1 constants plan-created, skill-completed and topic-completed unchanged.
- The exact logging rules are in section 8. No other event is added.

5. Step 3 — Selectors and date helpers
Add pure, unit-tested helpers in src/lib/selectors.js and, if needed, src/lib/dates.js. Keep progress/overdue calculations calculated and never stored.

- isTaskOverdue(task, todayString): returns true when task.status === 'pending', task.dueDate is not null, and task.dueDate is before todayString. Compare date-only 'YYYY-MM-DD' strings (or existing dates.js helpers), never new Date(dateString) comparisons. Completed tasks are neither overdue nor upcoming.
- getOverdueTasks(tasks, todayString): filters tasks using isTaskOverdue.
- isTaskUpcoming(task, todayString): returns true when task.status === 'pending', task.dueDate is not null and dueDate is within the approved upcoming window: dueDate >= todayString and dueDate <= addDays(todayString, 7) (today through today + 7 days, inclusive). Overdue is dueDate < todayString; today is upcoming, not overdue; today + 8 is not upcoming; completed tasks are neither (Owner decision 12).
- getUpcomingTasks(tasks, todayString): filters using isTaskUpcoming.
- filterTasks(tasks, filters): pure filtering for the My Tasks controls. Support at least status (all | pending | completed), priority (all | high | medium | low) and plan (all | a specific planId); no project filter and no weekly filter. The exact layout of controls is left to DESIGN.md; the behavior is defined here.
- sortTasks(tasks, sortKey): pure sorting. Support due date (soonest first, tasks without a due date last), priority (high to low) and created date (newest first). Choose one visible default in the UI and keep it stable for equal values. Do not add an order field to Task.
- addDays(dateString, days) in src/lib/dates.js if needed for the upcoming window: pure local-calendar date addition returning a 'YYYY-MM-DD' string; handle month and year boundaries; keep getTodayString() and getWeekRange() behavior and tests unchanged.
- Do not implement getWeeklyLearningTasks, getWeeklyGoalProgress, weekly activity, or any weekly selector in Phase 2. The weekly goal and weekly chart belong to Phase 4 (Owner decision 6). Task.completedAt is still stored because completion needs it and later phases may use it; do not surface weekly counts now.

6. Step 4 — Validation schemas
Extend src/storage/schema.js with input schemas and reuse the existing taskSchema and resourceSchema as the entity source of truth. Do not create a second validation layer, do not change the Task/Resource/Activity fields, and do not change schemaVersion. The same Zod schemas validate store action input and drive inline form errors (as in Phase 1). Date-only fields remain 'YYYY-MM-DD' calendar strings; compare them by string/calendar logic.

Task validation rules:
- title: required, non-empty after trimming.
- description: optional string, default ''.
- dueDate: optional; empty/blank becomes null; when present must be a valid 'YYYY-MM-DD' date. No ordering constraint against plan dates.
- priority: required enum 'low' | 'medium' | 'high'; create form defaults to 'medium' if the UI uses a default.
- planId, skillId, topicId: optional/nullable ids. Enforce the link hierarchy (topicId requires skillId; skillId requires planId) and in the action verify existence and parent-child ownership (skill belongs to plan; topic belongs to skill).
- projectId is not accepted from the Phase 2 task input schema/UI; createTask sets it to null. Existing saved projectId values on a task are preserved by updateTask (Owner decision 1).
- status and completedAt are not editable through createTask/updateTask; only toggleTaskComplete sets them.

Resource validation rules:
- title: required, non-empty after trimming.
- type: required enum 'video' | 'article' | 'documentation' | 'tutorial' | 'note'.
- url: required, non-empty after trimming for every type except 'note'; for 'note' it is optional and blank becomes null. Keep the existing resourceSchema rule; trim whitespace. Do not invent a new URL-format rule unless the owner asks.
- description: optional string, default ''.
- planId: required for resources created in Learning Details (set to the current plan); skillId and topicId optional/nullable with the same link hierarchy and ownership validation as tasks.
- status starts as 'saved' on create and changes only through toggleResourceComplete; createdAt is set by the action and not editable.

Update rule: updateTask and updateResource validate the complete merged result against the schema and the link rules before writing anything. A rejected update leaves the stored data unchanged and adds no activity entry; the form shows the specific field error.

7. Step 5 — Recommended resources data
Create src/data/recommendedResources.js following the frozen read-only pattern of src/data/roadmaps.js:

- A recursively frozen (deepFreeze) read-only array of curated resources. Structure each entry with id, title, description, type (one of the Resource type values), url and category (one of the roadmap/plan categories: Frontend, Backend, Design). Include real, useful reference material for each category (for example official documentation, articles or tutorials); this is static reference content, not user data and not invented application statistics. Do not call an AI service or fetch data at runtime.
- Provide getRecommendedResourcesForPlan(plan) using the approved matching rule (Owner decision 10): compare the plan's category with the resource category after trimming and lowercasing; case-insensitive matching between Frontend, Backend and Design plans and recommendations. Show matching resources only; show an honest empty state when there are no matches, including for plans whose category does not match any recommendation category.
- Display the relevant recommended resources within Learning Details as read-only reference items: title, type, description and external link. Recommendations stay read-only: do not add an Add to My Resources action (Owner decision 10). Recommended resources are not stored in the user's resources collection and do not generate activity.

8. Step 6 — Activity logging events (exact)
Extend the existing Activity helper/types with exactly these Phase 2 events. Every entry uses a plain-text label and the entity's ID; labels remain meaningful after deletion. Keep Phase 1 events working unchanged.

Logged events:
- task-created: logged exactly once when createTask succeeds (from /tasks or from the Learning Details Add Task entry point). type 'task-created', entityType 'task', entityId = new task id, label 'Created task: <task title>', timestamp = now.
- task-completed: logged exactly once when toggleTaskComplete changes a task from pending to completed. type 'task-completed', entityType 'task', entityId = task id, label 'Completed task: <task title>', timestamp = now.
- resource-completed: logged exactly once when toggleResourceComplete changes a resource from saved to completed. type 'resource-completed', entityType 'resource', entityId = resource id, label 'Completed resource: <resource title>', timestamp = now.

Explicitly NOT logged in Phase 2:
- task edits (title, description, due date, priority, plan/skill/topic links), task deletion, task completion reversion (completed -> pending), task link changes on plan/skill/topic delete, and any task-created duplicates.
- resource creation (resource starts saved), resource edits, resource deletion, resource completion reversion (completed -> saved), resource link/type/URL changes, and any resource-created or resource-deleted event.
- any project event, project assignment, or weekly goal/activity event (not Phase 2).
- cascade deletes of resources or unassignment of tasks when a plan/skill/topic is deleted.
- Phase 1 plan-created, skill-completed and topic-completed rules remain exactly as approved in Phase 1.

A failed validation or a rejected action must not add an activity entry. Activity entries referencing a deleted task/resource/plan/skill/topic are preserved unchanged (never deleted, nulled or rewritten).

9. Step 7 — Reuse shared components and add task/resource UI components
Reuse the existing Phase 1 components and design tokens rather than creating variants:

- Modal: all task creation, task editing, task detail viewing and resource creation/editing dialogs. Preserve its accessible name, focus trap, Escape/backdrop close, focus restoration and inert background behavior; verify dialogs at 1440px and 390px.
- ConfirmDialog: every destructive delete (task, resource and the existing plan/skill/topic deletes). Each message states what will be removed and what will be kept. Extend the Phase 1 delete message helpers only for the new cascades and preserve existing Phase 1 messages/tests when no tasks/resources are present (section 10.3).
- Form controls: TextInput, TextAreaInput, SelectInput, DateInput, Checkbox and the existing FormField/validation helpers, keeping inline validation messages accessible (aria-invalid, aria-describedby, icon + text rather than color alone).
- StatusBadge, CategoryPill, EmptyState, Button/ButtonLink, Toast/useToast and PageHeader for the new pages/sections. Use only existing CSS-variable tokens in src/styles/tokens.css; no raw colour values. If a genuinely needed new token is proposed, add both Light and Dark values and record it for DESIGN.md rather than scattering colours.
- Add task-specific components under src/features/tasks/ (for example TaskCard/TaskItem, TaskFormModal, TaskDetailsModal, task display helpers) and resource components under src/features/resources/ (for example ResourceCard, ResourceFormModal, RecommendedResources, resource display helpers). Keep files small and plain; one main component per file with named exports.
- The task creation dialog component (TaskFormModal) is shared between the /tasks New Task action and the Learning Details Add Task entry point; do not create a second task creation form for Learning Details (Owner decision 9).
- Do not add controls that do nothing, project controls, disabled future features, or placeholder widgets.

10. Step 8 — Pages

10.1 My Tasks page (/tasks) — replace the Phase 1 placeholder
- Page header: title 'My Tasks' and a clear primary 'New Task' action opening the task creation dialog.
- Display all tasks with: title, short description, due date or 'No due date', priority badge/indicator, status indicator/checkbox, associated plan/skill/topic path when present, and created date where useful. Show explicit overdue and upcoming indicators for pending tasks using words/icons plus the semantic tokens (not color alone). Use the approved upcoming/overdue boundary from Step 3; completed tasks are neither overdue nor upcoming.
- Task list controls: status filter (All / Pending / Completed), priority filter (All / High / Medium / Low), plan filter (All plans / each plan), and sort controls for due date, priority and created date as defined in Step 3. No project filter and no weekly filter.
- Task completion uses toggleTaskComplete (checkbox or accessible control) and updates progress indicators/status immediately; un-completing a task is allowed and not logged. Completed tasks remain visible in the Completed view and can be filtered out in Pending.
- Clicking a task title/body or a dedicated details action opens a read-only task details dialog showing the full task information (title, description, due date, priority, status, associated plan/skill/topic, created date, completedAt when completed). Edit and delete actions are available from the task item and/or details dialog.
- Task creation dialog fields: title (required), description, due date (optional), priority (default medium), learning plan (optional select from existing plans), skill (optional select filtered to the chosen plan; no plan means no skill options), topic (optional select filtered to the chosen skill; no skill means no topic options). Do not include status, completedAt or any project field. Clear child selects when a parent changes.
- Task editing dialog uses the same fields with existing values; validate the whole task; preserve projectId if data contains one. Delete uses ConfirmDialog with clear removal/keep text.
- Empty states: no tasks at all (with a create-task action) and no tasks matching the active filters (with a way to clear filters). Honest, no invented statistics.
- Dialog and list behavior must work at 1440px and 390px, with no horizontal overflow or clipped content.

10.2 Learning Details (/learning/:planId) — additive resource, recommended-resource and Add Task entry point UI
Preserve all existing plan, skill and topic UI and behavior. Add resource management within this page (Owner decision 2), recommended resources (Owner decision 5 and 10) and the Add Task entry point (Owner decision 9):

- Resources section: heading 'Resources' with an 'Add Resource' action. List the current plan's resources (those whose planId is the current plan), including plan-level resources and those linked to a skill or topic. Each resource shows title, type badge/label, description, external URL as an accessible link (target and rel safe attributes; notes may have no link), saved/completed status with a toggle/checkbox, association label (Plan / Skill: <title> / Topic: <title>), edit and delete actions. Render resources stably (for example by createdAt ascending) because the Resource entity has no order field; do not add an order field.
- Resource creation dialog fields: title (required), type select (video/article/documentation/tutorial/note), URL (required for non-note; optional for note; label/helper makes this clear), description, optional skill select (skills of this plan), optional topic select (topics of selected skill). The plan is fixed to the current plan and shown as context (not a way to move to another plan); status is not editable in the form and starts saved. Clear the topic when skill changes.
- Resource editing dialog: same fields with existing values, plan fixed to the current plan; validate the whole resource; status changes only through the saved/completed toggle, not the form.
- Resource deletion uses ConfirmDialog explaining what is removed and that activity history is kept. Resource completion uses toggleResourceComplete and logs only saved -> completed. Do not add a new /resources route.
- Recommended resources section: heading such as 'Recommended Resources', displaying the static relevant recommended resources for this plan using the approved category matching from Step 5 (Frontend, Backend and Design plans; case-insensitive trimmed matching; honest empty state when no matches). Show title, type, description and external link; clearly separate these reference items from the user's own resources. Recommendations are read-only: do not add an Add to My Resources action (Owner decision 10) and do not store recommended items in user data.
- Add Task entry point (Owner decision 9): add an 'Add Task' action on Learning Details that opens the shared task creation dialog with planId pre-set to the current plan. The entry point may be placed in the plan summary/Skills area; if invoked from a skill or topic context it may pre-set that skillId/topicId as well, while otherwise the dialog's skill and topic selects remain optional and filtered to this plan and its skills/topics. The dialog allows the same fields as the /tasks creation dialog (title, description, due date, priority, optional skill/topic) and does not include status, completedAt or any project field. Submitting calls createTask and logs task-created once. The full task-management interface remains on /tasks: do not add a task list, task filters, task edit/delete management or task details management to Learning Details; do not duplicate task-management functionality.
- Invalid planId continues to show the existing 'Plan not found' state; keep it unchanged.

10.3 Delete cascades and integrity (owner-approved narrowly scoped Phase 2 extension)
Implement the TECHNICAL_PLAN.md section 5 delete table for the new entities, including resources attached to topics of a deleted skill/plan. This narrow extension to Phase 1 delete actions is approved by the owner (Owner decision 8); preserve all other Phase 1 behavior and existing Phase 1 confirmation wording when no tasks/resources are affected:

- deletePlan(planId): remove the plan, its skills and its topics (existing); also remove every resource whose planId is the deleted plan, whose skillId is one of that plan's deleted skills, or whose topicId is one of those skills' deleted topics. Keep tasks: clear planId, skillId and topicId on tasks that referenced the deleted plan, its skills or its topics; preserve the task itself, its other fields and any projectId. Preserve all activity entries unchanged.
- deleteSkill(skillId): remove the skill and its topics (existing); remove every resource with skillId = the deleted skill or topicId in the deleted skill's topics. Keep tasks: clear skillId and topicId on tasks that referenced the deleted skill or its topics; preserve planId and projectId on those tasks. Preserve activity entries.
- deleteTopic(topicId): remove the topic (existing); remove every resource with topicId = the deleted topic. Keep tasks: clear topicId on tasks that referenced the deleted topic; preserve planId and skillId. Preserve activity entries.
- Do not add project-deletion behavior (Phase 3 owns projects).
- Extend delete confirmation messages in src/features/learning/deleteMessages.js so they say what will be removed (including resources) and what will be kept (including tasks with links cleared and activity history). When a plan/skill/topic has no tasks or resources, keep the existing Phase 1 confirmation wording so existing tests continue to pass; add tests for the new wording.
- Run and test findDanglingReferences after every cascade and link change; after a cascade the data must contain no missing or mismatched links. Keep assertNoDanglingReferences in development after actions.
- Preserve Phase 1 completion, progress and ordering behavior exactly; only the approved delete cascades and additive Learning Details UI (resources, recommended resources, Add Task entry point) are allowed Phase 2 changes to Phase 1 behavior.

11. Step 9 — Unit tests (Vitest)
Add tests alongside the new code (same style and fake-storage helpers as Phase 1). Cover at minimum:

- Task input validation: required title (trimmed), optional valid due date, blank/invalid due date rejection, priority enum, link hierarchy errors (topic requires skill; skill requires plan), invalid unknown link IDs and mismatched parent-child links; create starts pending with completedAt null and projectId null; update validates merged task and leaves data unchanged on rejection; update ignores status/completedAt/projectId changes and preserves existing projectId.
- Task actions: create/update/delete/toggle; logging exactly task-created on create and task-completed only on pending -> completed; no log on edit/delete/un-complete; activity preserved after delete; unknown IDs throw; findDanglingReferences clean after each action.
- Task selectors and date helpers: overdue boundary (dueDate before today vs today vs future), approved upcoming boundaries (today and today + 7 included; today + 8 excluded; completed tasks neither overdue nor upcoming; pending due today is upcoming not overdue; pending due yesterday is overdue), no-due-date behavior, sorting due date/priority/created date with no-due-date last and stable ties, status/priority/plan filters, addDays month/year boundaries; verify no weekly selector is implemented (do not add weekly goal tests for Phase 2).
- Resource input validation: required title, type enum, URL required non-empty except notes, note URL optional/null, link hierarchy/consistency, invalid IDs and mismatch rejection; create starts saved; update ignores status/createdAt/id/planId changes; update validates merged resource and leaves data unchanged on rejection.
- Resource actions: create/update/delete/toggle; resource-completed logged only on saved -> completed, no log on create/edit/delete/un-complete; activity preserved after delete; findDanglingReferences clean.
- Cascades: deleting a plan removes its resources and clears planId/skillId/topicId on its tasks while preserving tasks and activity; deleting a skill removes its resources and clears skillId/topicId on tasks while preserving planId; deleting a topic removes its resources and clears topicId on tasks while preserving planId/skillId; tasks of unaffected entities are unchanged; new delete messages state removal/keep facts; existing Phase 1 messages unchanged when no tasks/resources exist.
- Recommended resources: data frozen and read-only, required fields/type/category valid, approved category matching between Frontend, Backend and Design plans and recommendations (including case/trim handling, no-match and custom-category empty match) and no mutation.
- Activity logging exact list: allowed events fire in the expected operations; excluded operations (edits, deletes, reversions, project/weekly) add no entries; Phase 1 event tests remain unchanged.
- Store integration: Phase 2 actions work through createAppStore, persist through the existing subscription + adapter and reload; newer-version protection still holds when tasks/resources actions are used.
- Confirm all existing Phase 0 and Phase 1 unit tests still pass unmodified unless a listed cascade/message change intentionally requires an update; report any such update explicitly.

12. Step 10 — Playwright tests
Add real-browser tests (Chromium, existing Playwright config) and keep Phase 0 and Phase 1 suites passing. Cover at minimum:

- My Tasks: empty state; create task via dialog with validation errors and valid save; create/edit/delete with ConfirmDialog text and persistence after reload; priority, due date and plan/skill/topic association saved and shown; task completion toggle and un-completion; completed tasks persist; filters status/priority/plan and sort options; overdue and upcoming indicators with the approved boundary (today through today + 7 inclusive are upcoming; earlier pending dates are overdue; completed tasks are neither); task details dialog opens/closes with Escape and restores focus; dialogs usable and no horizontal overflow at 1440px and 390px; no console errors.
- Learning Details Add Task entry point: Add Task action opens the shared creation dialog pre-linked to the current plan; skill/topic can be pre-set from context or optionally selected; submitting creates a task that appears on /tasks with the links shown and logs task-created once; Cancel/Escape close without creating; the entry point does not duplicate task list/filter/edit/delete management on Learning Details; works at 1440px and 390px.
- Learning Details resources: add plan-level, skill-linked and topic-linked resources via dialog; validation errors (missing title, missing URL for non-note, note without URL accepted); edit and delete (ConfirmDialog); saved/completed toggle persists after reload and logs only completion; external link has safe attributes; resources display under the correct plan; recommended resources section shows relevant static items by approved category matching and an honest empty state (including an unmatched category); no Add to My Resources action exists; invalid planId unchanged; no console errors or overflow at 1440px/390px in Light and Dark with real data.
- Cascades in UI: deleting a plan/skill/topic that has resources and linked tasks shows the updated confirmation wording, removes the resources and keeps tasks with cleared links; activity history remains; Phase 1 plan/skill/topic flows and completion behavior still pass.
- Phase 0 and Phase 1 end-to-end tests (shell, theme, drawer, storage states, learning plans, roadmaps, learning details, layout) still pass. Report any intentional update explicitly.

13. Step 11 — Captures and Gemini review
- Full captures: capture every route with real Phase 2 content at 1440px and 390px in Light and Dark into captures/phase-2/ (separate from screenshots/). Do this with a new/extended project Playwright script; keep Phase 0/phase-1 captures intact. Real data should include a roadmap-created plan with skills/topics, user resources linked to plan/skill/topic (at least one completed), and tasks (pending, overdue, upcoming, completed, with priority and associations) created through actual UI/store actions, not hardcoded display data.
- Gemini design: quota check first (stop and ask under 10%), write a new Phase 2 PLAN.md section with full DESIGN_BRIEF.md text and Phase 2 design task, run the global design command, implement DESIGN.md. Do not edit DESIGN.md.
- Gemini review process (Owner decision 11): two separate page submissions per review round, treated as the same round, with a maximum of three rounds overall for Phase 2. Each submission uses the global review command (which accepts only screenshots/desktop.png and screenshots/mobile.png) and covers one page at 1440px and 390px in the default System theme (resolved to Light in headless Chromium).
  - Submission A — Tasks interface: /tasks at 1440px and 390px.
  - Submission B — Resource management in Learning Details: /learning/:planId at 1440px and 390px, showing user resources (plan/skill/topic associations and at least one completed resource) and the recommended resources section.
  - Round numbering: restart at 1 for Phase 2. Use the same --round N with --max 3 for both submissions in the same round. Corresponding submissions A and B in round N are one round; the maximum is three rounds (rounds 1, 2 and 3) for Phase 2 overall.
  - Before every submission inspect screenshots/ and ensure it contains only the intended current desktop.png and mobile.png for that page; never assume the global script clears old images; never send captures/ to the review script.
  - Record each submission and its verdict separately in PLAN.md (for example round 1A and round 1B rows), including the actual RESULT printed, whether a new REVIEW.md was produced, and the evidence stamp. Never write or edit REVIEW.md; each submission overwrites the single REVIEW.md output, so the PLAN.md record and final report must carry both submission verdicts.
  - A round is complete when both submissions have been reviewed. If either submission returns CHANGES_REQUESTED, fix every numbered item for the affected page(s), record any declined items with reasons under Deviations, refresh the full captures and review images, and run round N+1 with both page submissions A and B following the same process. After round 3, stop and report what remains open. Follow the global workflow for UNPARSEABLE, UNAVAILABLE and ERROR handling for each submission (UNPARSEABLE is not approval; re-run that submission once as the global workflow requires; UNAVAILABLE/ERROR retry at most once then report honestly). Do not claim overall Phase 2 approval unless both latest submissions are APPROVED with the REVIEWED_BY: agy stamp; if either submission is not APPROVED, the overall Phase 2 review status is not APPROVED and the final report must state the exact per-submission results.
  - Reproducible real-data setup (record exact details in PLAN.md and the handoff):
    - For Submission A (/tasks): create real data through the UI, for example add the Frontend Development roadmap and create tasks via the task dialog (pending with an overdue due date, pending with an upcoming due date such as today or today + 7, a completed task, a high-priority task, and tasks linked to the plan, a skill and a topic). Record the task titles, dates, priorities, associations and steps. Capture /tasks at 1440px and 390px in the default theme into screenshots/desktop.png and screenshots/mobile.png.
    - For Submission B (/learning/:planId): create a real plan through the UI (for example the Frontend Development roadmap) and add real resources through the Learning Details dialog linked to the plan, a skill and a topic, including at least one completed resource; leave the recommended resources section visible. Record the plan title/ID, resource titles/types/URLs/links/status and steps. Capture the plan's Learning Details page at 1440px and 390px in the default theme into screenshots/desktop.png and screenshots/mobile.png.
    - Because global shoot.mjs starts from empty storage, use a project Playwright capture script with the owner-approved substitution and record the exact script and setup steps in PLAN.md (as done for Phase 1). Each submission must leave only desktop.png and mobile.png in screenshots/ before the review command runs.
- The Gemini visual review is limited to the two submitted images per submission and does not approve every page, theme, dialog, interaction or storage state; report that limitation honestly for each submission.

14. Step 12 — Documentation
- Update README.md: new real /tasks page, resource management, recommended resources and Add Task entry point inside Learning Details, new source areas/data file, any new npm scripts (if a new capture script/command is added), and Phase 2 status. Replace outdated status lines rather than adding contradictions.
- Plan: add a new Phase 2 section to PLAN.md (do not overwrite Phase 0/Phase 1 history): Phase 2 checklist, design/review status, a round table recording each submission (A and B) and its verdict separately per round, deviations, open items, commands/results and capture details (including exact review setup details).
- Add a Phase 2 section to docs/LEARNING_NOTES.md in the same learner-friendly style as Phase 0 and Phase 1: explain task/resource actions, pure selectors and date handling, link hierarchy validation, exact activity events, delete cascades with tasks/resources, task dialogs, the Learning Details Add Task entry point, resource management within Learning Details, recommended resources, and how the new pages connect to the store.
- Do not create or edit DESIGN.md or REVIEW.md; the global scripts own them.

15. Step 13 — Final verification and handoff
Run and report: lint; unit tests (count and confirm Phase 0/Phase 1 tests still pass); Playwright tests (count and confirm Phase 0/Phase 1 tests still pass); production build; captures; storage safety checks; task dialog/drawer accessibility checks; mobile/desktop overflow checks; Gemini design/review outcomes with the required status values (APPROVED / CHANGES_REQUESTED / UNPARSEABLE / UNAVAILABLE / ERROR / SKIPPED_BY_OWNER) reported separately for each submission (/tasks and Learning Details resource management), the round each submission belongs to, and whether a new REVIEW.md was actually produced by the latest attempt for each submission; confirmation that no Phase 3+ feature (projects, dashboard, progress chart, achievements, weekly goal selector) was built.

The handoff must include the same ten items Phase 0/Phase 1 used: what was implemented (including the approved delete-cascade extension, Add Task entry point, resources, recommended resources); files/folders created or changed; commands run and results; test/lint/build results; capture locations and coverage; Gemini design and latest review outcome for both submissions including whether REVIEW.md was produced and the per-submission verdicts; known limitations/outstanding issues; confirmation that no Phase 3+ feature was built; deviations; and a request for owner review and approval. Do not start Phase 3 until the owner explicitly approves Phase 2.

Definition of Done
Phase 2 is complete only when: tasks are fully usable end to end on /tasks (CRUD, completion, due dates, priority, plan/skill/topic association, filters, sorting, overdue/upcoming indicators with the approved boundary, dialogs on desktop and mobile); the Learning Details Add Task entry point pre-links the current plan and optionally skill/topic without duplicating task management; resources are fully usable within Learning Details (CRUD, saved/completed status, link associations, external links) and recommended resources display with approved category matching and read-only behavior; the approved delete cascades match TECHNICAL_PLAN.md section 5 with no dangling references and preserve existing Phase 1 behavior/wording when no tasks/resources exist; the exact Phase 2 activity rules are implemented; Phase 0 and Phase 1 behavior and tests remain passing; all new tests, lint and build pass; captures are taken under captures/phase-2/; the two-submission Gemini review process is completed (or its skip/unavailable/error outcome is honestly recorded per submission) with each submission verdict recorded; documentation and learning notes are updated; and the owner has received the handoff. Owner approval is a separate required gate.

16. Required final status values
Report the actual latest Gemini outcome for each of the two submissions (/tasks and Learning Details resource management) using the global workflow's terminology: APPROVED, CHANGES_REQUESTED, UNPARSEABLE, UNAVAILABLE, ERROR, or SKIPPED_BY_OWNER, together with the round number of each submission. Also state the overall Phase 2 review status: APPROVED only when both latest submissions are APPROVED; otherwise report the exact non-approved result(s) for the outstanding submission(s). UNPARSEABLE, UNAVAILABLE, ERROR and SKIPPED_BY_OWNER are not approvals.

17. File structure additions and focused changes (indicative)
- src/store/actions/tasks.js (new), src/store/actions/resources.js (new), extend src/store/actions/activity.js (event constants/comments) and src/store/useAppStore.js (wire new actions). Extend src/store/actions/plans.js, skills.js and topics.js only for the approved delete cascades. Extend src/storage/schema.js with Phase 2 input schemas.
- src/lib/selectors.js extend with task selectors; src/lib/dates.js add addDays if needed.
- src/data/recommendedResources.js (new, frozen).
- src/features/tasks/: replace TasksPage.jsx placeholder and add task components/dialogs/display helpers (including the shared TaskFormModal).
- src/features/resources/: resource components/dialogs/recommended-resources component/display helpers.
- src/features/learning/LearningDetailsPage.jsx: additive resources, recommended-resources and Add Task entry point UI; src/features/learning/deleteMessages.js: cascade-aware delete messages while preserving old wording when no tasks/resources exist.
- Tests: new unit tests next to code; new Playwright specs and helpers; capture/review scripts for Phase 2 under e2e/; captures/phase-2/ (new); documentation and README/PLAN updates. Do not edit DESIGN.md or REVIEW.md.

18. Code principles reminder
Keep files small and responsibilities separate (components render, actions compute new data, selectors calculate, adapter persists). Use named exports and plain functions. Comment the why, not the what. Do not add dead code or unimplemented future controls. Use the existing theme tokens and shared components; no arbitrary colours. Write learner-friendly explanations in docs/LEARNING_NOTES.md.

19. Revision 2 — owner decisions on Revision 1 open questions (resolved)
All five questions from Revision 1 are settled by the owner's Revision 2 decisions. No question remains open for implementation:

1. Extending Phase 1 delete actions: APPROVED. Allow the narrowly scoped extension of Phase 1 delete actions to remove associated resources and clear task links as specified in TECHNICAL_PLAN.md section 5. Preserve existing Phase 1 behavior and confirmation wording when no tasks/resources are affected. Mapped to Owner decision 8 and section 10.3.
2. Tasks inside Learning Details: INCLUDE. Add an Add Task entry point within Learning Details, pre-linked to the current plan and optionally the selected skill/topic. The full task-management interface remains on /tasks. Do not duplicate task-management functionality. Mapped to Owner decision 9 and sections 10.2, 4 and 9.
3. Recommended resources: APPROVED. Use category matching between Frontend, Backend and Design plans and recommendations. Show an honest empty state when there are no matches. Keep recommendations read-only. Do not add an Add to My Resources action. Mapped to Owner decision 10 and section 7.
4. Gemini review: APPROVED. Use two separate page submissions: /tasks and Learning Details resource management. Treat corresponding submissions as the same review round, with a maximum of three rounds for Phase 2 overall. Record each submission and its verdict separately. Mapped to Owner decision 11 and section 13.
5. Upcoming-task boundary: APPROVED. Today through today + 7 days inclusive is upcoming. Earlier dates are overdue if pending. Completed tasks are neither. Mapped to Owner decision 12 and section 5.

Remaining genuine contradictions after Revision 2: none identified. The approved source documents (PRODUCT.md, FEATURES.md, DESIGN_BRIEF.md, TECHNICAL_PLAN.md) are not edited; where TECHNICAL_PLAN.md is broader or silent (for example it mentions task assignment to projects, while Owner decision 1 defers project assignment UI to Phase 3), these Phase 2 owner decisions govern implementation. If any other document conflicts with this file, stop and ask the owner before implementing.
