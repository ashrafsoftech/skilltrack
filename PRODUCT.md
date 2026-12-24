# SkillTrack --- Product Definition

## 1. Product Overview

**Product name:** SkillTrack

**Tagline:** Learn with direction. Grow with purpose.

**Product category:** Personal learning and project management platform.

SkillTrack is a platform that helps people organise their learning,
develop new skills, manage personal projects and monitor their progress.

It gives users a structured way to decide what they want to learn,
understand what they should do next, organise learning activities and
measure their development over time.

Rather than switching between notebooks, task managers, bookmarks and
spreadsheets, users can manage their learning journey in one organised
workspace.

## 2. The Problem

People who want to learn new skills often experience several
difficulties: - They do not know where to start. - They struggle to
organise what they need to learn. - They find it difficult to maintain
consistency. - Learning resources become scattered across different
platforms. - They forget tasks and learning deadlines. - They start
projects but struggle to complete them. - They cannot easily measure
their progress.

SkillTrack addresses these problems by combining learning plans,
roadmaps, tasks, resources, projects and progress tracking.

## 3. Target Audience

SkillTrack is designed for people interested in personal, academic or
professional development.

Its potential users include: - University students. - Software
developers. - Designers. - Entrepreneurs. - Self-taught learners. -
Professionals learning new skills. - Anyone pursuing structured personal
development.

The platform should remain flexible enough to support different learning
goals without becoming a social network or a full online course
platform.

## 4. Core Product Promise

SkillTrack should help users answer three questions: 1. What do I want
to learn? 2. What should I do next? 3. How much progress have I made?

Every major feature should contribute to answering at least one of these
questions.

## 5. Core Product Capabilities

### A. Learning Plans

Users can create personal learning plans from scratch or select
recommended learning roadmaps.

They should be able to customise selected roadmaps to suit their goals.

### B. Learning Roadmaps

SkillTrack provides structured learning paths for different areas, such
as: - Frontend Development. - Backend Development. - UI/UX Design. -
Other professional and technical skills.

Each roadmap should organise learning into logical stages, skills and
topics.

### C. Learning Management

Users can track their learning at two levels: - Simple tracking: mark
skills or topics as completed. - Detailed tracking: break skills into
topics, tasks and learning activities.

### D. Learning Resources

Users can access recommended learning resources and add their own.

Resources may include: - YouTube videos. - Articles. - Official
documentation. - Online tutorials. - Personal notes. - Useful bookmarks.

### E. Tasks and Reminders

Users can organise learning activities, set deadlines, assign priorities
and monitor overdue tasks.

They can also configure their reminder preferences.

### F. Project Management

Users can create projects and manage their development.

Projects can contain descriptions, tasks, milestones, deadlines,
technologies, repository links and live project links.

### G. Progress Tracking

SkillTrack provides a visual overview of learning activities, completed
skills, projects and overall development.

### H. Achievements

The platform uses subtle gamification to encourage consistency
through: - Learning streaks. - Weekly goals. - Milestone celebrations. -
Skill completion badges. - Achievements.

Gamification should remain professional rather than childish.

## 6. Main Application Modules

1.  Dashboard
2.  My Learning
3.  Explore Roadmaps
4.  Learning Details
5.  My Tasks
6.  My Projects
7.  Progress
8.  Achievements
9.  Profile and Settings

## 7. Product Scope

### Initial Release --- MVP

The first release should focus on: - A functional dashboard. - Creating
and managing learning plans. - Selecting and customising recommended
roadmaps. - Tracking skills and learning topics. - Adding and managing
learning resources. - Creating and completing tasks. - Basic project
management. - Progress summaries. - Persistent data using
localStorage. - Responsive layouts. - Light, Dark and System themes.

### Later Releases

The following features can be introduced after the MVP is stable: -
Advanced project milestones and analytics. - More detailed learning
reports. - Browser notifications. - Advanced reminder scheduling. -
Expanded achievements and streak tracking. - Data export and backup. -
Backend integration and real user accounts.

The later features remain part of the product vision but should not
delay the initial release.

**MVP clarification:** A minimal weekly learning goal is included in the
MVP Dashboard and Progress experience, as specified in
`TECHNICAL_PLAN.md`. It consists of one editable target and the current
week's completed learning-task count. Streaks, goal history and advanced
goal features remain later enhancements.

## 8. Product Boundaries

SkillTrack is: - A personal learning management platform. - A personal
task and project management workspace. - A skill development tracker. -
A structured learning roadmap platform.

SkillTrack is not intended to be: - A social networking platform. - A
video hosting platform. - A full online course marketplace. - A
replacement for every project management tool.

## 9. Product Success Criteria

The product should be considered successful when a user can: 1. Open the
dashboard and understand their learning situation. 2. Create a learning
plan or select a roadmap. 3. Organise skills and learning activities. 4.
Add and access learning resources. 5. Create and complete tasks. 6.
Manage personal projects. 7. View meaningful progress information. 8.
Return later and find their data preserved.

## 10. Development Principles

-   Build functional features, not just attractive screens.
-   Prioritise usability and clarity.
-   Keep the interface consistent across all modules.
-   Use reusable components.
-   Write maintainable and understandable code.
-   Make the application responsive.
-   Validate important user inputs.
-   Preserve user data between sessions.
-   Avoid unnecessary complexity.
-   Do not introduce a backend, database, real authentication or paid
    external services without explicit approval from the project owner.
