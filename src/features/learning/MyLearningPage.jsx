/* My Learning route placeholder. Learning plans arrive in Phase 1. */

import { BookOpen } from 'lucide-react';
import { PlaceholderPage } from '../../components/PlaceholderPage.jsx';

export function MyLearningPage() {
  return (
    <PlaceholderPage
      icon={BookOpen}
      title="My Learning"
      subtitle="Create and manage your learning plans."
      cardTitle="Learning plans arrive in Phase 1"
      description="This page will let you create, edit and delete learning plans, follow their calculated progress and open each plan's details."
    />
  );
}
