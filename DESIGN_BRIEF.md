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
