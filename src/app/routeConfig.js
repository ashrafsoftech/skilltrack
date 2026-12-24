/* Route table for SkillTrack.
   APP_ROUTES is used by the router and by the top bar to show page context. */

import { matchPath } from 'react-router';
import { NotFoundPage } from './NotFoundPage.jsx';
import { AchievementsPage } from '../features/achievements/AchievementsPage.jsx';
import { DashboardPage } from '../features/dashboard/DashboardPage.jsx';
import { LearningDetailsPage } from '../features/learning/LearningDetailsPage.jsx';
import { MyLearningPage } from '../features/learning/MyLearningPage.jsx';
import { ProgressPage } from '../features/progress/ProgressPage.jsx';
import { ProjectPage } from '../features/projects/ProjectPage.jsx';
import { ProjectsPage } from '../features/projects/ProjectsPage.jsx';
import { RoadmapPreviewPage } from '../features/roadmaps/RoadmapPreviewPage.jsx';
import { RoadmapsPage } from '../features/roadmaps/RoadmapsPage.jsx';
import { SettingsPage } from '../features/settings/SettingsPage.jsx';
import { TasksPage } from '../features/tasks/TasksPage.jsx';

export const APP_ROUTES = [
  { path: '/', title: 'Dashboard', Component: DashboardPage },
  { path: '/learning', title: 'My Learning', Component: MyLearningPage },
  {
    path: '/learning/:planId',
    title: 'Learning Details',
    parentLabel: 'My Learning',
    parentPath: '/learning',
    Component: LearningDetailsPage,
  },
  { path: '/roadmaps', title: 'Explore Roadmaps', Component: RoadmapsPage },
  {
    path: '/roadmaps/:roadmapId',
    title: 'Roadmap Preview',
    parentLabel: 'Explore Roadmaps',
    parentPath: '/roadmaps',
    Component: RoadmapPreviewPage,
  },
  { path: '/tasks', title: 'My Tasks', Component: TasksPage },
  { path: '/projects', title: 'My Projects', Component: ProjectsPage },
  {
    path: '/projects/:projectId',
    title: 'Project',
    parentLabel: 'My Projects',
    parentPath: '/projects',
    Component: ProjectPage,
  },
  { path: '/progress', title: 'Progress', Component: ProgressPage },
  { path: '/achievements', title: 'Achievements', Component: AchievementsPage },
  { path: '/settings', title: 'Profile & Settings', Component: SettingsPage },
  { path: '*', title: 'Page Not Found', Component: NotFoundPage },
];

const NOT_FOUND_ROUTE = APP_ROUTES.find((route) => route.path === '*');

// Find the route metadata for the current address, or the not found route.
export function getRouteMatch(pathname) {
  for (const route of APP_ROUTES) {
    if (route.path === '*') {
      continue;
    }
    if (matchPath({ path: route.path, end: true }, pathname)) {
      return route;
    }
  }
  return NOT_FOUND_ROUTE;
}
