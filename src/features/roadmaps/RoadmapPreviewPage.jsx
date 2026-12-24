/* Roadmap preview route placeholder. Roadmap previews arrive in Phase 1. */

import { Map } from 'lucide-react';
import { PlaceholderPage } from '../../components/PlaceholderPage.jsx';

export function RoadmapPreviewPage() {
  return (
    <PlaceholderPage
      icon={Map}
      title="Roadmap Preview"
      subtitle="A closer look at a recommended roadmap."
      cardTitle="Roadmap previews arrive in Phase 1"
      description="This page will show a roadmap's stages, skills, difficulty, estimated duration and an action to add it to My Learning."
    />
  );
}
