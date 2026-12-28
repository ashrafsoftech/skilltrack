SkillTrack — Phase 1 Instructions (Learning Core)
Status: Revision 4 — final owner-review draft. Do not begin Phase 1 until the owner explicitly approves this file. Phase 0 is approved.

Revision 4: incorporates the final roadmap-date decision: roadmap-added plans use today's date via the existing getTodayString() helper, targetDate: null, and status: 'active'. It also removes wording that treated settled behavior as an open question and clarifies which existing files Phase 1 may update. No architecture, stack or data-model change is introduced.

Read before starting: docs/planning/PRODUCT.md, docs/planning/FEATURES.md (sections 2, 3 and 4), docs/planning/DESIGN_BRIEF.md (sections 7, 8 and 14), docs/planning/TECHNICAL_PLAN.md (sections 5, 6, 9, 14 and 16), the project CLAUDE.md, and the owner's global CLAUDE.md and WORKFLOW.md. Also re-read docs/LEARNING_NOTES.md's Phase 0 section and the existing Phase 0 code before writing anything, so Phase 1 extends it rather than duplicating it.

Approval gate: Do not begin Phase 1 until the owner has approved this file. Do not begin Phase 2 until Phase 1 is complete and the owner has approved the handoff.

1. Purpose and scope
   Phase 1 is Learning Core, per TECHNICAL_PLAN.md section 14: learning plan CRUD, Explore Roadmaps with preview and add-to-My-Learning, and Learning Details with skills and topics (simple and detailed tracking, calculated progress, skill completion kept consistent with topics per section 6).

Build:

- Store actions for Plans, Skills and Topics (create, edit, delete), following the existing createAppStore pattern from Phase 0. No new store architecture.
- The calculated selectors from TECHNICAL_PLAN.md section 6: skill progress, syncSkillCompletion, plan progress.
- Static roadmap data (src/data/roadmaps.js) for Frontend Development, Backend Development and UI/UX Design, and createPlanFromRoadmap, exactly as section 9 describes.
- Real pages: My Learning (/learning), Explore Roadmaps (/roadmaps, /roadmaps/:roadmapId), Learning Details (/learning/:planId).
- Shared components named in TECHNICAL_PLAN.md section 14: Modal, ConfirmDialog, form controls, ProgressBar, StatusBadge, feedback/toast messages.
- Activity log entries for key actions (plan created, skill completed, topic completed, and so on), using the Activity entity already defined in the Phase 0 schema.
- Unit tests for the new actions and selectors, and Playwright tests for the new flows.
- A Phase 1 section in docs/LEARNING_NOTES.md.
  Do not build in Phase 1 (these remain later phases, per TECHNICAL_PLAN.md section 14 and FEATURES.md section 13's priority list):
- Resources (FEATURES.md section 4 lists "Add learning resources" as a Learning Details feature, but resource management is explicitly Phase 2 work in TECHNICAL_PLAN.md section 14 — see the scope note below).
- Tasks of any kind, including the "create smaller learning tasks" line in FEATURES.md section 4 (Phase 2).
- Projects, achievements, the Dashboard, or the Progress page.
- Anything from FEATURES.md Priority 2 or 3.
  Owner decision A (settled): FEATURES.md section 4 lists adding resources and creating tasks among Learning Details' required features, but TECHNICAL_PLAN.md's phase breakdown assigns resources and tasks to Phase 2. The owner has decided: resources and tasks remain entirely in Phase 2. Phase 1's Learning Details page covers only plan, skill and topic management — no resource or task entry point, disabled or otherwise, and no placeholder referencing them. Nothing in this page should hint at functionality that doesn't exist yet.

2. Rules and authority (unchanged from Phase 0)
1. The owner decides product scope, architecture, dependencies and phase approval.
1. Claude Code implements, tests and coordinates reviews only within the approved documents.
1. Gemini designs and reviews; it never edits project files.
1. Follow the global CLAUDE.md and WORKFLOW.md for workflow commands, quota checks, retries, verdicts, review rounds, safety and final reporting. Do not copy or modify those files or scripts.
1. Quota stop: when agy usage shows under 10% remaining, stop and ask the owner before continuing, rather than silently proceeding without Gemini.
1. The global scripts own DESIGN.md and any REVIEW.md they produce. Never create, edit or delete either file. Never assume REVIEW.md exists; check the PLAN.md round table, not a possibly-stale file, for the latest verdict.
1. PLAN.md is the record of phase tasks, decisions, deviations and review rounds. For Phase 1, start a new PLAN.md entry (or a new file if the existing one is unwieldy — ask the owner if unsure) rather than silently overwriting the Phase 0 record; Phase 0's history should remain readable.
1. Maximum of three review rounds per request. Phase 1 is a new request: round numbering restarts at 1.
1. No new dependencies, stack changes, backend, database, authentication, deployment, payments or paid services without the owner's approval. (Recharts remains out of scope until Phase 4 — not needed here.)
1. Preserve existing project files and their history. Do not delete or replace files wholesale. Phase 1 may add new source files and make focused changes only to the existing implementation, tests, README.md, PLAN.md, and docs/LEARNING_NOTES.md where the steps below explicitly require them. Do not modify PRODUCT.md, FEATURES.md, DESIGN_BRIEF.md, TECHNICAL_PLAN.md, PHASE_0_INSTRUCTIONS.md, this instruction file, or either CLAUDE.md.
1. Do not claim a Gemini review or approval unless the real review ran and the global workflow's evidence supports the claim.
1. If instructions conflict, stop and ask the owner.
1. No secrets, API keys, passwords, personal data or .env files may be committed.
1. Do not regress Phase 0. Running the Phase 0 unit and Playwright suites must still pass unless a listed Phase 1 change intentionally affects them (for example, routes that are no longer placeholders). If a Phase 0 test needs updating because its page now has real content, say so explicitly in the report rather than silently deleting or weakening it.
1. Step 1 — Preflight

- Confirm the owner has approved Phase 0 and this file before proceeding.
- Re-read the current state of src/, the Phase 0 store, schema, and routes, so new work matches existing patterns (naming, file size, comment style) rather than reinventing them.
- Confirm git status is clean (Phase 0 committed) before starting new work.
- Run the full Phase 0 test suite once as a baseline (npm test, npm run test:e2e) and confirm it still passes before changing anything.
- Inspect the global workflow scripts again if their behavior isn't already confirmed from Phase 0 (quota command, design command, review command, screenshot naming). Do not assume it has changed, but do not assume unverified details either.

4. Step 2 — Store actions: Plans, Skills, Topics
   Before writing any action, inspect the actual Phase 0 src/store/useAppStore.js and its existing actions (setTheme, dismissStorageNotice, openMobileNav, closeMobileNav) to confirm exactly how actions are wired in — whether they're exposed as store methods, dispatched through a central function, or something else. The function signatures below describe what each action does, not a prescribed file-level API; match whatever pattern Phase 0 actually used, rather than introducing a second, different way of calling the store. Do not add a second persistence mechanism, a new middleware, or an abstraction layer between these actions and the store — every new action is a plain function that computes an updated data object exactly the way setTheme already does, and the existing subscription + adapter.save() + page-close save mechanism (unchanged since Phase 0) persists it. If the actual Phase 0 pattern differs from what's assumed anywhere in this document, follow the real pattern and note the difference in PLAN.md rather than silently choosing one or the other.

Create src/store/actions/plans.js, src/store/actions/skills.js, src/store/actions/topics.js, and src/store/actions/activity.js, following that confirmed pattern.

Plans (plans.js):

- createPlan({ title, description, category, startDate, targetDate }) — validates (see Validation below), creates an ID, sets status: 'active', createdAt/updatedAt, logs a plan-created activity entry.
- updatePlan(planId, changes) — validates changed fields, updates updatedAt.
- deletePlan(planId) — cascades per TECHNICAL_PLAN.md section 5's delete table: removes the plan's skills and topics. No resources or tasks exist yet in Phase 1, so there is nothing further to cascade to or unassign — do not write speculative cleanup code for entities that don't exist yet; that logic belongs in the phase that introduces them. Activity entries referencing the deleted plan/skills/topics are kept, unchanged — TECHNICAL_PLAN.md section 5 is explicit: "The activity log keeps its entries. Its labels are plain text and do not depend on the deleted item existing." Do not delete, null out, or rewrite activity entries when their entity is removed.
- createPlanFromRoadmap(roadmap) — per section 9: deep-copies the roadmap's skills/topics with new IDs, sets sourceRoadmapId, never mutates the roadmap source. Unit test must confirm the original roadmap data is unchanged after creating and then editing the resulting plan.
  - Logging, settled: this action calls logActivity for plan-created exactly once, for the plan as a whole — it must not call createSkill/createTopic (and therefore must not trigger their own logging, if any) in a loop to build the copy; it builds the skills/topics arrays directly as part of the one deep-copy operation.
  - Completion state, settled: every copied skill and topic is created completed: false, completedAt: null, regardless of anything in the roadmap source (the roadmap data itself has no completion concept — it's a template, not a user's progress). Because nothing is completed during the copy, no skill-completed or topic-completed activity entries are ever generated by this action — those only fire on an actual completion transition, which can't happen at creation time.
  - Roadmap date defaults — settled owner decision: adding a roadmap is a single-click action with no date-entry form. Set startDate to today's date using the existing getTodayString() helper from Phase 0's src/lib/dates.js; set targetDate to null; set status to 'active'. The user can edit the dates later through the normal plan-editing flow. These defaults are final. Do not ask the owner to decide them again.
- Plan completion is settled, not an open question. TECHNICAL_PLAN.md section 6 is explicit: "Plan.status ... are chosen by the user, not calculated." A plan's active/completed status is a manual toggle the user sets, exactly like Project.status will be in Phase 3 — it is never derived automatically from whether all its skills are complete. Implement updatePlan so status can be set to 'completed' or back to 'active' like any other field; there is no separate "complete the plan" action and no automatic transition triggered by skill completion. The plan's calculated progress percentage (Step 4) and its manually-set status are two independent pieces of information — a plan can show 100% progress while still marked active, or vice versa, and that is correct, not a bug. If the UI wants to nudge the user ("all skills are done — mark this plan complete?"), that's a Step 9 UI affordance calling the same updatePlan, not new status logic.
  Skills (skills.js):
- createSkill(planId, { title, description, targetDate }) — ordering, settled: assign order = (highest existing order among that plan's skills) + 1, or 0 if the plan has no skills yet.
- updateSkill(skillId, changes).
- deleteSkill(skillId) — cascades per the delete table: removes its topics. No resources exist yet to cascade to. Ordering, settled: deleting a skill does not renumber the order of its plan's remaining skills — their existing order values are left exactly as they were (gaps in the sequence are fine; order establishes relative sequence, not a dense index).
- toggleSkillComplete(skillId) — the user's own checkbox action for a skill without topics. Must call the shared completion logic (see Step 3) rather than setting completed directly, so the no-topics / has-topics distinction stays in one place.
  Topics (topics.js):
- createTopic(skillId, { title }) — same ordering rule, scoped to that skill's topics: order = (highest existing order among that skill's topics) + 1, or 0 if none yet. Per section 6, adding a topic to an already-complete skill must make the skill incomplete again — this has to go through the shared completion logic, not be forgotten.
- updateTopic(topicId, changes).
- deleteTopic(topicId) — per section 6, deleting the last incomplete topic completes the skill; deleting every topic returns control to the skill's own checkbox. Route through the shared logic. Ordering, settled: the remaining topics' order values are left unchanged, same rule as deleting a skill above.
- Display rule (both lists): skills render sorted by order ascending within a plan; topics render sorted by order ascending within a skill. This is a render-time sort wherever the list is displayed (Step 9), not a re-write of stored data.
- toggleTopicComplete(topicId) — routes through the shared logic (completing the last topic completes the skill; uncompleting any topic un-completes the skill).
  Activity (activity.js):
- logActivity({ type, entityType, entityId, label }) — appends to the activity collection with a generated ID and timestamp.
- Which operations are logged — settled, narrow interpretation (flagged for override): TECHNICAL_PLAN.md section 5 shows the type field's own examples as skill-completed, task-completed, plan-created — all creation or completion milestones, not edits or reversals. This matches the Dashboard's stated purpose for "Recent learning activities" (FEATURES.md section 1): a feed of what the learner accomplished, not an edit log. Phase 1 logs exactly these events and no others:
  - plan-created — when a plan is created (from scratch or from a roadmap).
  - skill-completed — when a skill transitions to complete (via its own checkbox, or because its last topic was completed).
  - topic-completed — when a topic transitions to complete.
  - Not logged: plan edits, plan status changes, skill/topic edits, skill/topic un-completion, or any delete. Logging every reversal and edit would turn "Recent activity" into noise rather than a meaningful trail, and nothing in the approved documents asks for it.
  - This event list is the approved Phase 1 behavior. Do not add edit, deletion, or un-completion events unless the owner separately approves a scope change.
- Every logActivity call stores a plain-text label (e.g. "Completed topic: Flexbox basics") rather than just IDs, so the entry remains meaningful even after the entity is later deleted (see the delete-cascade note under Plans above).
  All of the above are plain functions operating on the store's data and returning a new data object; they don't touch the DOM or localStorage directly — that's still the adapter's job, unchanged from Phase 0.
  Validation (settled)
  Zod is the approved validation library (TECHNICAL_PLAN.md section 2), and the project CLAUDE.md requires input validation. Extend the existing Phase 0 schemas in src/storage/schema.js — do not create a second, separate validation layer for forms. The same Zod schema validates both the store action's input (source of truth, always enforced) and drives the form's inline error messages (so the UI and the store can never disagree about what's valid).
  Field Rule
  Plan title Required, non-empty after trimming.
  Plan category Required, non-empty after trimming.
  Plan startDate Required, must be a valid YYYY-MM-DD string.
  Plan targetDate Optional. If present, must be a valid YYYY-MM-DD string on or after startDate. Reject (with a clear inline message) a target date before the start date.
  Skill title Required, non-empty after trimming.
  Skill targetDate Optional. If present, must be a valid YYYY-MM-DD string. No ordering constraint against the plan's dates is enforced in Phase 1.
  Topic title Required, non-empty after trimming.
  Date handling, settled: TECHNICAL_PLAN.md section 5 already requires dates to be stored as "YYYY-MM-DD" strings specifically to avoid time-zone bugs. Preserve that intent in the validation code itself: compare two date strings as calendar dates (e.g. lexical string comparison, which works correctly for zero-padded ISO YYYY-MM-DD strings, or via the existing dates.js helpers) — never new Date(dateString) > new Date(otherDateString), which can silently shift by the browser's local time zone and give a wrong answer right at a day boundary. Reuse Phase 0's src/lib/dates.js rather than adding a second date-comparison implementation.

Validate the resulting combination, not just the changed field. updatePlan(planId, changes) must validate { ...currentPlan, ...changes } as a whole before writing anything — so changing only startDate to a date after the existing targetDate is correctly rejected, even though targetDate itself wasn't touched in that call. A rejected update must leave the stored plan completely unchanged; nothing is written before the combined object passes validation.

A validation failure must never corrupt stored data or silently drop the invalid value — the action returns/rejects before any store update, and the form shows the specific field error, consistent with DESIGN_BRIEF.md section 15's "clear validation messages." 5. Step 3 — Shared skill-completion logic
Per TECHNICAL_PLAN.md section 6, implement one function — src/lib/skillCompletion.js exporting syncSkillCompletion(skill, topics, now) — that is the single place these rules live. Every skill/topic action in Step 2 (toggleSkillComplete, createTopic, deleteTopic, toggleTopicComplete) calls through it rather than re-implementing any part of this logic locally. No action may set skill.completed or skill.completedAt directly except by calling this function.

Determinism, settled: now is a parameter the calling action supplies (e.g. a timestamp string it generated once at the start of its own call), not something syncSkillCompletion reads itself via Date.now() internally. This keeps the function a pure, deterministic input→output mapping with no hidden clock dependency, so a unit test can pass a fixed timestamp and assert the exact completedAt value produced, rather than asserting "some timestamp was set." Every completedAt: now referenced in the tables below means "the now value passed into this call," not a fresh clock read.

Precondition check, run first on every call: does this skill currently have zero topics, or one or more?
A — Skill has zero topics ("simple tracking")
The skill's own checkbox is authoritative.
Trigger Result
toggleSkillComplete(skillId) while incomplete completed: true, completedAt: now
toggleSkillComplete(skillId) while complete completed: false, completedAt: null
B — Skill has one or more topics ("detailed tracking")
The skill's completion is derived from its topics; its own checkbox becomes a bulk-set action rather than an independent toggle.
Trigger Result
createTopic(skillId, ...) on a skill that is currently completed: true "New topic is created incomplete. The skill becomes completed: false, completedAt: null (it can no longer be ""all complete"" with a fresh incomplete topic present)."
createTopic(skillId, ...) on a skill that is already completed: false New topic is created incomplete. Skill status is unchanged (still incomplete).
toggleTopicComplete(topicId) completes a topic, and it was the last remaining incomplete topic That topic becomes complete. The skill becomes completed: true, completedAt: now.
toggleTopicComplete(topicId) completes a topic, but other topics are still incomplete That topic becomes complete. Skill status is unchanged (still incomplete).
toggleTopicComplete(topicId) un-completes a topic, on a skill that was completed: true That topic becomes incomplete. The skill becomes completed: false, completedAt: null.
toggleTopicComplete(topicId) un-completes a topic, on a skill that was already completed: false That topic becomes incomplete. Skill status is unchanged.
toggleSkillComplete(skillId) while the skill is incomplete (has ≥1 topics) All topics are set completed: true. Topics that were already complete keep their original completedAt; only newly-completed topics get completedAt: now. The skill becomes completed: true, completedAt: now.
toggleSkillComplete(skillId) while the skill is complete (has ≥1 topics) All topics are set completed: false, completedAt: null. The skill becomes completed: false, completedAt: null.
deleteTopic(topicId) removes a topic that was incomplete, and it was the last remaining incomplete topic (all others already complete) Topic is removed. The skill becomes completed: true, completedAt: now — deleting the only thing standing between the skill and completion completes it, exactly as if that topic had been ticked instead of deleted.
deleteTopic(topicId) removes a topic that was incomplete, and other incomplete topics remain Topic is removed. Skill status is unchanged.
deleteTopic(topicId) removes a topic that was already complete "Topic is removed. Re-evaluate: if the skill now has zero topics, fall through to case C below. Otherwise, re-run the ""are all remaining topics complete?"" check — removing a complete topic can only ever newly satisfy that condition if it was already true, so in practice skill status is unchanged here (this is called out explicitly so the implementation doesn't need to special-case it, but also doesn't silently get it wrong)."
C — Deleting the skill's last remaining topic (transition from B back to A)
Trigger Result
deleteTopic(topicId) removes a skill's only remaining topic The skill now has zero topics. Its completed/completedAt is left exactly as it was at the moment of deletion (do not force it to false, and do not force it to true). Control reverts to case A: the skill's own checkbox is authoritative again, starting from whatever state it was already in.
This is a pure function: input is the skill and its topics, output is the updated skill and the updated topics array. It must not read or write the store, localStorage, or anything else — that keeps it trivially unit-testable in isolation, per Step 10's required test list below. 6. Step 4 — Selectors
Add to src/lib/selectors.js (created but likely empty from Phase 0's scaffold):

- getSkillProgress(skill, topics) — 0/1 for a topic-less skill based on its checkbox; completed-topics/total-topics otherwise.
- getPlanProgress(plan, skills, allTopics) — average of its skills' progress, as a percentage. A plan with no skills returns null (render as an empty state, never 0%), per section 6.
  These are pure, calculated, never-stored values — consistent with the "progress is calculated, never stored" rule in the project CLAUDE.md.

7. Step 5 — Roadmap data
   Create src/data/roadmaps.js: a frozen (Object.freeze, recursively, or frozen at build time with a dev-mode assertion as TECHNICAL_PLAN.md section 9 requires), read-only array of three roadmaps — Frontend Development, Backend Development, UI/UX Design — each with id, title, description, category, difficulty, estimatedDuration (optional), and an ordered list of skills, each with its own ordered topics.

Content guidance (not prescriptive down to the word, but each roadmap should feel like a real, usable starting point, not a stub):

- Frontend Development: e.g. HTML & CSS fundamentals → JavaScript fundamentals → a modern framework (React) → tooling/build basics. 3–5 skills, each with 2–4 topics.
- Backend Development: e.g. a server-side language, HTTP/APIs, databases basics, authentication concepts. Similar depth.
- UI/UX Design: e.g. design principles, typography/color, wireframing/prototyping, usability testing basics. Similar depth.
  This is real content you're writing, not invented application data — it's static reference material the product is supposed to ship with, same as FEATURES.md section 3 requires ("Initial roadmap examples"). Keep it factually reasonable; don't worry about it being definitive, since roadmaps can be revised later without touching the architecture.

8. Step 6 — Shared components
   Per DESIGN_BRIEF.md section 14 and TECHNICAL_PLAN.md section 14, build (or extend Phase 0's components/ folder with):

- Modal — a generic dialog shell. Reuse the same accessible-dialog pattern Phase 0 already built for the mobile drawer (focus trap, role="dialog", aria-modal, Escape/backdrop close, focus restoration) rather than inventing a second one.
- ConfirmDialog — built on Modal; used for every delete (plans, skills, topics). Must state what will be removed and what will be kept, per TECHNICAL_PLAN.md section 5's rule that every delete explains itself.
- Form controls — labeled text input, textarea, select, and a date input, each with visible validation messaging (not color alone), consistent with DESIGN_BRIEF.md section 15.
- ProgressBar — renders a percentage, or an empty/placeholder state when the selector returns null (a plan with no skills). Never silently show 0% for "no data."
- StatusBadge — for plan status (active/completed) and roadmap difficulty; pairs color with a label or icon, never color alone.
- Feedback/toast message — brief confirmation after create/edit/delete actions, consistent with FEATURES.md section 12's "provide clear feedback after important actions."
  Use the existing design tokens (tokens.css) for all of these — no new arbitrary colors.

9. Step 7 — My Learning page (/learning)
   Replace the Phase 0 placeholder with the real page:

- List all plans as cards (title, description, category, StatusBadge, ProgressBar from the selector, skill count, optional target date — per DESIGN_BRIEF.md section 7).
- Filter/view for active vs. completed plans (FEATURES.md section 2).
- "Create plan" action opens a Modal with the plan form (from scratch — roadmap-based creation happens on the Explore Roadmaps page, Step 8).
- Edit and delete actions per plan (delete goes through ConfirmDialog).
- Clicking a plan card navigates to /learning/:planId (Learning Details).
- Empty state when there are no plans yet, offering both "create a plan" and a link to Explore Roadmaps.

10. Step 8 — Explore Roadmaps pages (/roadmaps, /roadmaps/:roadmapId)

- /roadmaps: list the three roadmaps as cards (title, description, difficulty, estimated duration if set, skill/stage count — per DESIGN_BRIEF.md section 8).
- /roadmaps/:roadmapId: a preview showing the roadmap's full skill/topic structure, with an "Add to My Learning" action that calls createPlanFromRoadmap and navigates to the new plan's Learning Details page.
- Customizing the resulting plan (editing its skills/topics after creation) must never alter the original roadmap data — this is directly testable via the unit test from Step 2.

11. Step 9 — Learning Details page (/learning/:planId)
    Per FEATURES.md section 4 and DESIGN_BRIEF.md section 7:

- Display plan info (title, description, category, dates, StatusBadge, overall ProgressBar).
- List skills in order; each skill shows its own progress (from the selector) and completion state.
- Expanding a skill shows its topics, each independently toggleable.
- Add/edit/delete skill and topic, each through the shared form controls and ConfirmDialog.
- Simple tracking (toggle a topic-less skill directly) and detailed tracking (expand into topics) both work, per FEATURES.md section 4's "two levels of tracking."
- Not found / invalid planId shows a clear message rather than a blank page or crash.
- No resource or task UI here yet (see the scope note in section 1).

12. Step 10 — Unit tests
    Cover at minimum:

- syncSkillCompletion: one test per row of the Step 3 transition tables, including both "deleting the last remaining topic" cases (case C) and the "deleting an already-complete topic" case in table B — these are exactly the transitions flagged during document review as needing explicit coverage, since an implementation could easily get one of them subtly wrong without a test catching it.
- Plan completion: updatePlan can set status to 'completed' and back to 'active' independently of skill completion; completing every skill does not automatically change plan.status (per the settled rule in Step 2); a plan's calculated progress and its manual status can disagree without that being treated as an error.
- getSkillProgress / getPlanProgress: including the no-skills / no-topics empty-state cases.
- Plan/skill/topic CRUD actions, including cascade-delete behavior from Step 2, and that activity entries referencing a deleted entity are preserved unchanged (not deleted, not rewritten).
- createPlanFromRoadmap: new IDs, deep copy, original roadmap untouched after editing the result; copied skills/topics are all completed: false; adding a roadmap produces exactly one plan-created activity entry and zero skill-completed/topic-completed entries, even for a roadmap with many skills and topics.
- Activity logging: exactly the three logged events (plan-created, skill-completed, topic-completed) fire when expected, and the explicitly-not-logged operations (edits, status changes, un-completions, deletes) do not add activity entries.
- Validation: each rule in the Validation table under Step 2 rejects the described invalid input and accepts the valid boundary case (e.g. targetDate equal to startDate is valid; one day earlier is not); updatePlan validates the full resulting plan, so changing only startDate to after an untouched existing targetDate is rejected and the stored plan is left unchanged; date comparisons give the correct result across a day boundary regardless of the test runner's local time zone.
- Ordering: a new skill/topic gets the next order value after its siblings (or 0 if there are none); deleting a skill or topic leaves its siblings' order values unchanged; a list renders in ascending order.
- syncSkillCompletion determinism: calling it twice with the same inputs and the same now value produces byte-identical output; the completedAt it sets is always exactly the now value passed in, never a freshly-read clock value.
- Confirm the Phase 0 storage/schema tests still pass unmodified (the schema doesn't need new fields for Phase 1 — plans/skills/topics were already defined in Phase 0's schema).

13. Step 11 — Playwright tests
    Cover at minimum:

- Create, edit, delete a plan from My Learning; data persists after reload.
- Add a roadmap to My Learning, then edit the resulting plan and confirm (via a second check, e.g. revisiting Explore Roadmaps) the original roadmap is unchanged.
- Expand a skill, toggle topics, confirm the skill's own completion state updates correctly in the UI.
- Delete a skill/topic via ConfirmDialog; confirm the stated "what will be removed" text matches what's actually removed, including deleting a skill's last remaining topic and confirming the skill's prior completion state is preserved, not reset.
- Manually mark a plan complete via its edit control, confirm the status persists after reload, and confirm this never happens automatically just because all its skills became complete.
- No console errors, no horizontal overflow at 1440px/390px, on all three new pages.
- Confirm the Phase 0 end-to-end suite (shell, theme, drawer, storage states) still passes.

14. Step 12 — Captures and Gemini review
    Same process as Phase 0: full captures of every route (now including real content, not placeholders) into captures/phase-1/, and a two-image review set in screenshots/ for the global scripts.

Owner decision B (settled): Learning Details. /learning/:planId is the review page — Phase 1 is called Learning Core, and the plan/skill/topic/progress relationship is its central functionality, so this is the better test of whether that core was implemented correctly, even though it needs more setup than My Learning. Before capturing, create one real plan with multiple skills and topics through the actual UI/actions (for example, add the Frontend Development roadmap, which already has several skills and topics per Step 5) — this is real data produced by real functionality, not hardcoded display data, and should be left in place (or easily reproducible) for the review screenshots. Record in PLAN.md exactly which plan was used, so the review is reproducible if it needs to be redone in a later round.

As before: quota check first (stop under 10%), run the design command with the full DESIGN_BRIEF.md text and this phase's new component/page requirements in PLAN.md, implement exactly what DESIGN.md specifies (or, if Gemini was skipped, from DESIGN_BRIEF.md directly), then the review loop (max 3 rounds, round numbers restart at 1 for this phase). Never assume REVIEW.md exists; check PLAN.md's round table for the latest actual result, exactly as Phase 0 was corrected to do. 15. Step 13 — Documentation

- Update README.md: new pages/routes, any new npm scripts (none expected), notes on the roadmap data.
- Update PLAN.md: Phase 1 checklist, design/review status, round table, deviations, outstanding items — as a new section, not overwriting Phase 0's record.
- Add a Phase 1 section to docs/LEARNING_NOTES.md, in the same learner-friendly style as Phase 0's: explain syncSkillCompletion, the selector pattern, how roadmap copying avoids mutating the source, and how the new pages connect to the store.

16. Step 14 — Final verification and handoff
    Run and report: lint, unit tests (count), Playwright tests (count, confirming Phase 0's suite still passes), production build, captures, Gemini design/review outcome (using the same required status values as Phase 0: APPROVED / CHANGES_REQUESTED / UNPARSEABLE / UNAVAILABLE / ERROR / SKIPPED_BY_OWNER), and confirmation that no Phase 2+ feature (resources, tasks, projects, achievements, dashboard, progress) was built.

The handoff must include the same ten items Phase 0's did: what was implemented, files created/changed, commands run, test/lint/build results, capture locations, Gemini outcomes (including whether a new REVIEW.md was actually produced), known limitations, confirmation of scope boundaries held, and a request for the owner's review and approval. Do not start Phase 2 until the owner explicitly approves Phase 1.
Definition of Done
Phase 1 is complete only when: plans/skills/topics are fully usable end to end through the UI; roadmap-to-plan copying is proven not to mutate the source; progress and completion calculations match section 6 exactly, including every edge case in Step 3; all new and all Phase 0 tests pass; the Gemini design and review process completed (or its skip/unavailable/error outcome is honestly recorded); documentation and learning notes are updated; and the owner has received the handoff. Owner approval is a separate, required gate.
