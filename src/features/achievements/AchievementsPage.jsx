/* Achievements route placeholder. Achievements are planned for a later release
   (Priority 2) and are an honest placeholder in the MVP. */

import { Trophy } from 'lucide-react';
import { PlaceholderPage } from '../../components/PlaceholderPage.jsx';

export function AchievementsPage() {
  return (
    <PlaceholderPage
      icon={Trophy}
      title="Achievements"
      subtitle="Milestones on your learning journey."
      cardTitle="Achievements are planned for a later release"
      description="Learning streaks, weekly goals, badges and milestones are part of the product vision but are not included in the MVP. This page will stay an honest placeholder until then."
    />
  );
}
