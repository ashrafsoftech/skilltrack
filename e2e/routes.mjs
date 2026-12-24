/* Pages shared by the Playwright tests and the capture script.
   Parameterised routes use sample ids because Phase 0 placeholders ignore the id. */

export const PAGES = [
  { name: 'dashboard', path: '/', title: 'Dashboard' },
  { name: 'my-learning', path: '/learning', title: 'My Learning' },
  { name: 'learning-details', path: '/learning/sample-plan', title: 'Learning Details' },
  { name: 'roadmaps', path: '/roadmaps', title: 'Explore Roadmaps' },
  { name: 'roadmap-preview', path: '/roadmaps/sample-roadmap', title: 'Roadmap Preview' },
  { name: 'tasks', path: '/tasks', title: 'My Tasks' },
  { name: 'projects', path: '/projects', title: 'My Projects' },
  { name: 'project', path: '/projects/sample-project', title: 'Project' },
  { name: 'progress', path: '/progress', title: 'Progress' },
  { name: 'achievements', path: '/achievements', title: 'Achievements' },
  { name: 'settings', path: '/settings', title: 'Profile & Settings' },
  { name: 'not-found', path: '/this-page-does-not-exist', title: 'Page Not Found' },
];

export const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};
