/* Project route placeholder. Project pages arrive in Phase 3. */

import { FolderKanban } from 'lucide-react';
import { PlaceholderPage } from '../../components/PlaceholderPage.jsx';

export function ProjectPage() {
  return (
    <PlaceholderPage
      icon={FolderKanban}
      title="Project"
      subtitle="Details and tasks for this project."
      cardTitle="Project pages arrive in Phase 3"
      description="This page will show a project's details, status, technologies, links and its assigned tasks."
    />
  );
}
