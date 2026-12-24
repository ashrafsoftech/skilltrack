/* My Projects route placeholder. Basic project management arrives in Phase 3. */

import { FolderKanban } from 'lucide-react';
import { PlaceholderPage } from '../../components/PlaceholderPage.jsx';

export function ProjectsPage() {
  return (
    <PlaceholderPage
      icon={FolderKanban}
      title="My Projects"
      subtitle="Organise and monitor your personal projects."
      cardTitle="Projects arrive in Phase 3"
      description="This page will let you create and manage projects with status, technologies, repository and live links, and progress calculated from assigned tasks."
    />
  );
}
