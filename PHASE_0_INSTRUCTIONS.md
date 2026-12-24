# SkillTrack --- Phase 0 Instructions (Foundation)

**Audience:** Claude Code, working as lead developer and orchestrator.\
**Status:** Corrected Revision 7 for owner use. This file replaces the
earlier `PHASE_0_INSTRUCTIONS.md`; do not treat both copies as active
instructions.

**Read before starting:** `PRODUCT.md`, `FEATURES.md`,
`DESIGN_BRIEF.md`, `TECHNICAL_PLAN.md`, the project `CLAUDE.md`, and the
owner's global `CLAUDE.md` and `WORKFLOW.md`.

**Approval gate:** Do not begin Phase 0 until the owner has approved
this file and `TECHNICAL_PLAN.md`. Do not begin Phase 1 until Phase 0 is
complete and the owner has approved the handoff.

------------------------------------------------------------------------

## 1. Purpose and scope

Phase 0 establishes the technical foundation only. It does not implement
the product features in Priority 1, 2 or 3.

Build: - The Vite React JavaScript project foundation. - Tailwind CSS
and centralised Light/Dark design tokens. - Light, Dark and System theme
behaviour, with System as the default. - The application shell,
responsive navigation and honest placeholder routes. - The Zod data
schema, defaults, migration mechanism and storage adapter. - The initial
Zustand store and theme action. - Vitest and Playwright setup. -
Full-page captures and the two-image Gemini review set. - Project
documentation and the Phase 0 learning notes.

Do not build learning-plan CRUD, roadmaps, task management, resource
management, project management, achievements or real dashboard
statistics in this phase.

## 2. Rules and authority

1.  The owner is the decision-maker for product scope, architecture,
    dependencies and phase approval.
2.  Claude Code is the lead developer and orchestrator. It may plan,
    implement, test and coordinate reviews only within the approved
    documents.
3.  Gemini designs and reviews. Gemini does not edit project files.
4.  Follow the owner's global `CLAUDE.md` and `WORKFLOW.md` for workflow
    commands, quota checks, retries, verdicts, review rounds, safety and
    final reporting. Do not copy or modify those global files or
    scripts.
13. **Quota stop (SkillTrack addition, stricter than the global default):** when `agy usage` shows under 10% quota remaining, stop and ask the owner for instruction before continuing, instead of silently continuing without Gemini as the global workflow would otherwise allow. Phase 0 depends on the Gemini design, so this stop applies before Step 3's design command runs.
5.  The global workflow owns `DESIGN.md` and any `REVIEW.md` it
    produces. Claude Code must not create, edit, rewrite or delete
    either file.
6.  `PLAN.md` is the project record for phase tasks, decisions,
    deviations and review-round history.
7.  Maximum of three review rounds per request. A new phase is a new
    request.
8.  Do not add dependencies, change the approved stack, introduce a
    backend, database, authentication, deployment, payments or paid
    services without owner approval.
9.  Never overwrite or delete an existing project file during setup.
    Inspect first. Preserve an existing README and add to it.
10. Do not claim a Gemini review or approval unless the real review ran
    and the global workflow's required evidence supports the claim.
11. If instructions conflict, stop and ask the owner. The global
    workflow governs its own mechanics; SkillTrack documents may add
    stricter project-specific owner gates.
12. No secrets, API keys, passwords, personal data or `.env` files may
    be committed.

## 3. Step 1 --- Preflight and inspect

Before changing anything:

-   Confirm the exact working directory and repository root.
-   List all files and folders, including hidden files.
-   Inspect the existing Git status, branch and remotes.
-   Confirm whether Git is already initialised.
-   Inspect existing files before deciding what to create.
-   Confirm Node.js, npm and Git versions.
-   Inspect the global workflow scripts that the project will use.
    Confirm the actual command syntax, inputs, outputs, screenshot
    naming and review behaviour from the scripts and global
    instructions; do not assume undocumented behaviour.
-   Check the existing `screenshots/` directory before each Gemini
    review. Do not assume the global capture script clears old images.
-   Confirm that the global workflow tools and Gemini command are
    available according to the global workflow.

Do not delete, overwrite, move or rename anything during preflight. If
the folder is not in the expected state, stop and report the findings
before scaffolding.

## 4. Step 2 --- Safely scaffold the project

Use the approved Vite React JavaScript template and npm.

-   Do not use a TypeScript template.
-   Do not overwrite existing files.
-   Preserve an existing `README.md`; add the SkillTrack setup and
    project information to it rather than replacing it.
-   Preserve the existing Node `.gitignore` and extend it only if
    necessary.
-   Do not copy global Claude workflow files or scripts into the
    project.
-   Install only the approved dependencies and official-template
    development tools permitted by `TECHNICAL_PLAN.md`.
-   Record actual installed tool versions in `README.md`.
-   Do not run destructive cleanup commands.

If a required file already exists and conflicts with the planned
scaffold, stop and ask the owner rather than replacing it.

## 5. Step 3 --- Prepare the design plan

Use the global workflow's design procedure exactly. Before running the design command, run the quota check (rule 13) and stop if it applies.

-   `PLAN.md` must include the relevant product context and the full
    design requirements from `DESIGN_BRIEF.md`, copied in full rather than summarised or condensed, together with the Phase
    0 scope and design task.
-   The global design command reads `PLAN.md`, not `DESIGN_BRIEF.md`
    directly.
-   Gemini is responsible for producing `DESIGN.md`.
-   Claude Code must not write a substitute `DESIGN.md`.

If the global workflow reports a design result that requires retry,
follow its retry procedure. If design remains unavailable or fails after
the required handling, stop and ask the owner. Do not proceed by
pretending that a design was produced. If the result is unparseable,
follow the global workflow's exact handling and report it accurately.

If the owner explicitly instructs that Gemini is to be skipped, follow
that instruction and record the skip. Use the approved design brief and
technical plan as the design source; do not invent a new visual system.

## 6. Step 4 --- Set up Tailwind and design tokens

Follow the current stable Tailwind Vite setup appropriate to the
installed version.

Create the central token file at `src/styles/tokens.css` and the
Tailwind/base stylesheet at `src/styles/index.css`.

-   Use role-based CSS variables, not colour-specific component values.
-   Define Light and Dark token values.
-   Include background, surface, muted surface, border, foreground,
    muted foreground, primary, primary foreground, success, warning and
    danger roles, plus any justified typography, spacing, radius and
    shadow tokens.
-   Use the indigo/blue-violet visual direction with restrained semantic
    colours.
-   Do not scatter arbitrary colour values through components.

When Gemini design succeeded, derive concrete values from `DESIGN.md`.
When Gemini was explicitly skipped, derive them from `DESIGN_BRIEF.md`
and the approved token requirements in `TECHNICAL_PLAN.md`. Do not
reference a missing `DESIGN.md`.

## 7. Step 5 --- Build the data schema and storage layer

Implement the storage foundation described in `TECHNICAL_PLAN.md`.

Create: - `src/storage/schema.js` - `src/storage/defaults.js` -
`src/storage/migrations.js` - `src/storage/integrity.js` -
`src/storage/adapter.js`

Key requirements:

-   Zod schemas are the source of truth for the persisted data shape.
    Add JSDoc typedefs.
-   Persist the envelope `{ schemaVersion: 1, data: ... }` under
    `skilltrack:v1`.
-   Use the five distinct storage situations: first launch, corrupted
    data, newer-version data, unavailable storage and save failure.
-   Obtain storage lazily through `getStorage()` inside error handling
    because even accessing `window.localStorage` may throw.
-   Load in this order: parse JSON; validate only the envelope; migrate;
    validate migrated data against the current schema; return data.
-   For corrupted data, back up the raw text to `skilltrack:v1:backup`
    before defaults are used. If backup fails, do not overwrite the
    original and pause saving for the session.
-   For newer-version data, leave the original untouched, do not create
    a backup, and pause all saving for the session.
-   For unavailable storage, do not attempt backup and pause all saving
    for the session, even if later writes might work.
-   For a save failure after a readable load, preserve in-memory data,
    report the warning and retry on a later change.
-   The adapter alone writes the `skilltrack:theme` mirror, and only
    after the main data save succeeds.
-   No other application file may write to localStorage. The pre-paint
    theme script is the only other storage access and it only reads.
-   `findDanglingReferences` detects missing and mismatched parent-child
    links, but is not a load-time corruption gate.

Do not implement feature CRUD actions in Phase 0.

## 8. Step 6 --- Create the initial Zustand store

Create the store through `createAppStore(adapter)` so tests can supply a
fake adapter.

The initial store should contain: - The default persisted data returned
by `adapter.load()`. - The storage status returned by the adapter. - The
theme preference action and resolved theme behaviour. - Minimal UI state
needed by the shell, such as whether the mobile drawer is open.

Persist only application data, never transient UI state.

Use an explicit store subscription and adapter save method as described
in `TECHNICAL_PLAN.md`; do not replace this with Zustand's persist
middleware.

## 9. Step 7 --- Implement the theme system

Implement Light, Dark and System preferences.

-   System is the default.
-   Resolve System using `prefers-color-scheme`.
-   Update live when the system preference changes while System is
    selected.
-   Manual Light or Dark overrides the system preference.
-   Persist the selected preference through the main data and
    adapter-managed mirror.
-   Set `data-theme` and `color-scheme` on the document root.
-   Add the small pre-paint script to `index.html`. It reads
    `skilltrack:theme` only, wraps all storage access (including the
    localStorage getter) in `try/catch`, and falls back safely to
    System.
-   Avoid a flash of the wrong theme.
-   Respect reduced-motion preferences.

The project `CLAUDE.md` must permit the necessary `index.html` edit
during Phase 0. Do not edit unrelated protected documents.

## 10. Step 8 --- Build the application shell and routes

Build the consistent shell only: - Sidebar for desktop. - Top bar and
page context. - Mobile slide-in navigation drawer. - Main content
area. - Route definitions and not-found page. - Honest placeholder page
content for all approved routes.

The mobile drawer must behave as an accessible modal dialog: - It has an
accessible name. - Opening it moves focus inside. - Tab and Shift+Tab
remain within it and wrap. - Background content is inert while it is
open. - Escape, backdrop click and navigation close it. - Focus returns
to the menu button after closing.

Use React Router declaratively. Do not add inert search, notification or
profile controls that look functional but do nothing. Do not display
invented statistics.

## 11. Step 9 --- Add unit tests

Use Vitest for pure logic. At minimum, cover:

-   Valid and invalid schema data, including the task/resource link
    hierarchy constraints.
-   First launch and valid saved data.
-   Corrupted JSON and invalid envelope.
-   Migration before current-schema validation.
-   Newer-version data preservation and paused saving.
-   Unavailable storage, including a throwing `getStorage` function,
    with no backup and no later writes.
-   Save failure and recovery after a later successful save.
-   Failed backup without overwriting the original.
-   Theme mirror written only after a successful main save, not written
    when saving is paused, and mirror-only failure not changing status.
-   `findDanglingReferences` missing and mismatch cases.
-   Theme resolution.
-   Week/date helper behaviour if implemented in the foundation.
-   Store protection against overwriting newer-version data, including
    page-close save behaviour.

Tests must use injected fake storage; do not add a DOM testing
dependency solely for the storage adapter.

## 12. Step 10 --- Add Playwright tests

Use the project's Playwright setup for real-browser checks.

At minimum, test:

-   All routes load and navigation works.
-   Desktop and mobile layouts at 1440px and 390px.
-   No horizontal overflow.
-   Theme selection persists after reload.
-   System theme follows the emulated device preference, including a
    live preference change.
-   The root element has the correct theme before application JavaScript
    runs.
-   Mobile drawer keyboard focus, focus trapping, inert background,
    Escape, backdrop, link close and focus restoration.
-   Corrupted, unavailable and newer-version storage states show the
    correct warning/recovery behaviour.
-   Newer-version data remains byte-for-byte unchanged after
    interactions and page-close save.
-   No console errors on the routes.

Do not add product feature flows that belong to later phases.

## 13. Step 11 --- Capture the foundation

Use the project's Playwright capture script to capture the Phase 0
shell.

-   Save full captures under `captures/phase-0/`.
-   Capture all routes at 1440px and 390px in Light and Dark.
-   Use the agreed default-theme settings route for the two-image Gemini
    review set.
-   Keep the full captures separate from `screenshots/`, which is
    reserved for the global Gemini review script's two-image input.
-   If Gemini was skipped, still capture the required full set for owner
    inspection.

When comparing the shell to the design, use `DESIGN.md` if Gemini
produced it. If Gemini was explicitly skipped, compare against
`DESIGN_BRIEF.md` and the approved technical requirements instead.

## 14. Step 12 --- Gemini visual review

Follow the global review command and result handling exactly.

Before each review: - Confirm the correct review page and default
theme. - Inspect the contents of the `screenshots/` input folder. -
Ensure the folder contains only the intended current desktop and mobile
images. - Do not assume the global script clears old images. - Do not
send the full `captures/` folder to the global review script.

The global review is limited to the two images it accepts. Report that
limitation honestly; it does not approve every page, theme or
interaction.

Record each round and its result in `PLAN.md`. Do not edit the
`REVIEW.md` generated by the global script.

Result handling: - `APPROVED` means the reviewed screenshots were
approved; it does not waive other tests or owner approval. -
`CHANGES_REQUESTED` requires the agreed correction loop, within the
three-round maximum. - `UNPARSEABLE` is a distinct result, not approval.
The global script may still produce a `REVIEW.md` for it. If it does,
leave that file unchanged and record the unparseable result in
`PLAN.md`; follow the global workflow's retry/handling instructions. -
`UNAVAILABLE` or `ERROR` may produce no new `REVIEW.md`. Confirm whether
a new file was actually produced; do not infer the result from an old,
stale `REVIEW.md`. - Never describe an old `REVIEW.md` as the result of
the latest attempt. - If the design step was skipped by owner
instruction, do not run a review that depends on a missing design.
Record the skip and ask the owner if the workflow requires a decision.

A review is not approved merely because a file exists or contains a
stamp. Use the global workflow's exact evidence and verdict rules.

## 15. Step 13 --- Documentation

Update, without overwriting existing content: - `README.md`: project
description, setup/run/test/build commands, installed versions, folder
overview and relevant foundation notes. - `PLAN.md`: Phase 0 checklist,
design/review status, each review round, deviations and outstanding
items. - `docs/LEARNING_NOTES.md`: explain the foundation, Vite/React
structure, tokens/themes, Zod schema, adapter, Zustand store and tests
in learner-friendly language.

Do not create or edit `DESIGN.md` or `REVIEW.md`; the global scripts own
them.

## 16. Step 14 --- Final verification and owner handoff

Run and report: - Lint. - Unit tests. - Playwright end-to-end tests. -
Production build. - Desktop/mobile and Light/Dark captures. - Storage
safety checks. - Theme and mobile drawer accessibility checks. - Gemini
design/review outcomes, or the explicit owner-approved
skip/unavailability/error result.

Do not proceed if required checks fail. Report failures accurately and
ask the owner how to proceed.

The final handoff must include: 1. What was implemented in Phase 0. 2.
Files and folders created or changed. 3. Actual commands run and their
results. 4. Test, lint and build results. 5. Capture locations and
coverage. 6. Gemini design result and latest review result, including
`UNPARSEABLE`, `UNAVAILABLE` or `ERROR` when applicable. 7. Whether a
new `REVIEW.md` was produced by the latest review attempt. 8. Known
limitations and outstanding issues. 9. Confirmation that no Priority 1
product features were implemented. 10. A request for owner review and
approval.

**Do not start Phase 1 until the owner explicitly approves Phase 0.**

## Definition of Done

Phase 0 is complete only when the approved foundation is implemented,
all required checks pass, the documentation and learning notes are
updated, the review outcome is honestly recorded, and the owner has
received the handoff. Owner approval is a separate required gate.

------------------------------------------------------------------------

## Required final status values

Report the actual latest Gemini outcome using the global workflow's
terminology: - `APPROVED` - `CHANGES_REQUESTED` - `UNPARSEABLE` -
`UNAVAILABLE` - `ERROR` - `SKIPPED_BY_OWNER`

`UNPARSEABLE`, `UNAVAILABLE`, `ERROR` and `SKIPPED_BY_OWNER` are not
approvals.