# SkillTrack --- Functional Feature Requirements

This document defines what each major SkillTrack module should do.

## 1. Dashboard

**Purpose:** Give users an overview of their learning activities and
current progress.

### Required features

-   Welcome message.
-   Overview cards showing relevant statistics.
-   Active learning plans.
-   Learning progress indicators.
-   Upcoming tasks and deadlines.
-   Recent learning activities.
-   Project overview.
-   Weekly learning goal.
-   Quick actions.

### Expected interactions

-   Clicking a learning plan opens its details.
-   Clicking a task opens its task details.
-   Clicking a project opens its project page.
-   Quick actions allow users to create a plan, task or project.

The dashboard should display real application data, not unrelated
hardcoded statistics.

## 2. My Learning

**Purpose:** Allow users to create and manage their learning plans.

### Required features

-   Create a learning plan.
-   Edit a learning plan.
-   Delete a learning plan.
-   View all learning plans.
-   View active and completed plans.
-   Track overall plan progress.
-   Add skills to a plan.
-   Set learning goals and optional target dates.

### Learning plan information

Each plan should support: - Title. - Description. - Category. - Start
date. - Target completion date. - Status. - Skills or learning stages. -
Progress.

### Expected interactions

Users should be able to open a plan and manage the skills and activities
associated with it.

## 3. Explore Roadmaps

**Purpose:** Provide structured recommended learning paths.

### Initial roadmap examples

-   Frontend Development.
-   Backend Development.
-   UI/UX Design.

### Required features

-   Display available roadmaps.
-   Show roadmap descriptions.
-   Show roadmap categories and difficulty levels.
-   Show the skills or stages included.
-   Preview roadmap contents.
-   Add a roadmap to My Learning.
-   Customise an added roadmap.

### Important behaviour

Adding a roadmap should create a user's own learning plan based on that
roadmap.

Customising the user's plan must not accidentally modify the original
recommended roadmap.

## 4. Learning Details

**Purpose:** Help users manage the contents of individual learning
plans.

### Required features

-   Display plan information.
-   Display skills and learning stages.
-   Add, edit and delete skills.
-   Mark skills as completed.
-   Expand a skill to display its topics.
-   Add, edit and delete topics.
-   Create smaller learning tasks.
-   Add learning resources.
-   Set optional deadlines.
-   Display completion progress.

### Two levels of tracking

**Simple tracking:** Users can mark a skill or topic as completed.

**Detailed tracking:** Users can expand a skill into smaller topics and
activities and track each separately.

Progress should update when the user completes an activity.

## 5. Learning Resources

**Purpose:** Keep useful learning materials organised.

### Required features

-   Add a resource.
-   Edit resource details.
-   Delete a resource.
-   Open an external resource link.
-   Associate a resource with a learning plan, skill or topic.
-   Mark resources as saved or completed.
-   Display recommended resources.

### Resource information

-   Resource title.
-   Resource type.
-   URL.
-   Description.
-   Associated skill or topic.
-   Completion status.

Resource types may include video, article, documentation, tutorial and
personal note.

Recommended resources can initially be maintained as curated application
data. An AI recommendation engine is not required for the MVP.

## 6. My Tasks

**Purpose:** Organise learning activities and deadlines.

### Required features

-   Create tasks.
-   Edit tasks.
-   Delete tasks.
-   Mark tasks as completed.
-   Set due dates.
-   Set priority levels.
-   Assign tasks to learning plans or projects.
-   Display pending tasks.
-   Display completed tasks.
-   Identify overdue tasks.
-   Filter and sort tasks.

### Task information

-   Title.
-   Description.
-   Due date.
-   Priority.
-   Status.
-   Associated learning plan or project.
-   Creation date.

### Reminders

The product vision includes configurable reminders.

For the MVP, implement in-app indicators for upcoming and overdue tasks.
Advanced scheduling and browser notifications can follow later.

Users should eventually be able to enable or disable reminder
preferences.

## 7. My Projects

**Purpose:** Allow users to organise and monitor personal projects.

### Basic project features

-   Create a project.
-   Edit a project.
-   Delete a project.
-   View all projects.
-   Track project status.
-   Track project progress.

### Project information

-   Project title.
-   Description.
-   Start date.
-   Target date.
-   Status.
-   Technologies or tools.
-   Repository URL.
-   Live project URL.
-   Optional screenshots.

### Detailed project management

Later stages should support: - Project milestones. - Project-specific
tasks. - Milestone deadlines. - Completion tracking. - Project progress
summaries.

The MVP should first deliver reliable project creation, editing, status
tracking and persistence.

## 8. Progress

**Purpose:** Help users understand their development over time.

### Required features

-   Completed learning plans.
-   Active learning plans.
-   Completed skills.
-   Completed tasks.
-   Project progress.
-   Weekly learning activity.
-   Goal completion indicators.

Use charts and progress indicators only when they represent meaningful
application data.

Avoid displaying invented statistics.

Advanced historical analytics can be introduced later.

## 9. Achievements

**Purpose:** Encourage consistent learning.

### Planned achievements

-   Learning streaks.
-   Weekly learning goals.
-   Skill completion badges.
-   Learning milestones.
-   Project completion achievements.

### Design requirements

-   Keep achievements professional.
-   Avoid excessive animations.
-   Avoid making the application feel like a children's game.
-   Reward meaningful progress rather than meaningless clicks.

The basic achievement system can follow the MVP.

## 10. Profile and Settings

**Purpose:** Allow users to manage their preferences.

### Planned features

-   Profile information.
-   Basic account preferences.
-   Theme selection.
-   Reminder preferences.
-   Learning preferences.

### Theme requirements

Provide three theme options: 1. Light. 2. Dark. 3. System.

System should be the default for new users.

When System is selected, the application should follow the device's
current appearance preference.

When Light or Dark is selected manually, that choice should override the
device preference.

The selected preference should persist between sessions.

## 11. Data Management

For the initial frontend-only version: - Use localStorage for
application data persistence. - Store learning plans, skills, tasks,
projects and preferences. - Load saved data when the application
starts. - Update saved data when users make changes. - Handle missing or
invalid stored data safely. - Avoid accidental data loss when updating
application state.

Keep data operations organised so a future backend can replace
localStorage without requiring a complete rewrite.

## 12. Functional Quality Requirements

All implemented features should: - Have working interactions. - Validate
required fields. - Provide clear feedback after important actions. -
Handle empty states. - Handle invalid inputs. - Support editing and
deletion where applicable. - Update dependent progress indicators. -
Preserve data after refreshing the page. - Work on desktop and mobile.

## 13. MVP Priority

### Priority 1 --- Essential

-   Dashboard.
-   Learning plans.
-   Recommended roadmaps.
-   Learning details.
-   Basic resource management.
-   Task management.
-   Basic project management.
-   localStorage persistence.
-   Theme system.
-   Responsive navigation and layouts.

### Priority 2 --- Product Enhancement

-   Detailed project milestones.
-   Advanced progress analytics.
-   Weekly goals.
-   Learning streaks.
-   Achievements.
-   In-app reminder preferences.

### Priority 3 --- Future Expansion

-   Browser notifications.
-   Data export and backup.
-   Backend and database.
-   Real authentication.
-   Cloud synchronisation.
-   Advanced recommendation features.

Do not start Priority 2 or Priority 3 features before Priority 1 is
stable and tested.

**MVP clarification:** The Dashboard includes a minimal weekly learning
goal in the MVP as defined in `TECHNICAL_PLAN.md`: one editable weekly
target and a count of completed learning tasks for the current
Monday--Sunday week. Streaks, goal history, richer goal management and
advanced analytics remain Priority 2.
