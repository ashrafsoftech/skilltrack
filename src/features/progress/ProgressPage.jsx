/* Progress route placeholder. Real progress charts arrive in Phase 4. */

import { BarChart3 } from 'lucide-react';
import { PlaceholderPage } from '../../components/PlaceholderPage.jsx';

export function ProgressPage() {
  return (
    <PlaceholderPage
      icon={BarChart3}
      title="Progress"
      subtitle="See your development over time."
      cardTitle="Progress charts arrive in Phase 4"
      description="This page will show real charts of your completed plans, skills and tasks, project progress and weekly learning activity."
    />
  );
}
