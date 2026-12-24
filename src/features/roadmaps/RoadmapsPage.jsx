/* Explore Roadmaps route placeholder. Recommended roadmaps arrive in Phase 1. */

import { Map } from 'lucide-react';
import { PlaceholderPage } from '../../components/PlaceholderPage.jsx';

export function RoadmapsPage() {
  return (
    <PlaceholderPage
      icon={Map}
      title="Explore Roadmaps"
      subtitle="Recommended learning paths to start from."
      cardTitle="Roadmaps arrive in Phase 1"
      description="This page will show recommended roadmaps for frontend development, backend development and UI/UX design, with previews and an action to add a roadmap to My Learning."
    />
  );
}
