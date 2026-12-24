/* Navigation items shared by the desktop sidebar and the mobile drawer. */

import {
  Award,
  BarChart3,
  BookOpen,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  Map,
  Settings,
} from 'lucide-react';

export const PRIMARY_NAV_ITEMS = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'My Learning', to: '/learning', icon: BookOpen },
  { label: 'Explore Roadmaps', to: '/roadmaps', icon: Map },
  { label: 'My Tasks', to: '/tasks', icon: CheckSquare },
  { label: 'My Projects', to: '/projects', icon: FolderKanban },
  { label: 'Progress', to: '/progress', icon: BarChart3 },
  { label: 'Achievements', to: '/achievements', icon: Award },
];

export const SECONDARY_NAV_ITEMS = [
  { label: 'Profile & Settings', to: '/settings', icon: Settings },
];
