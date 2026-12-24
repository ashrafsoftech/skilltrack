/* Dashboard route placeholder. Real dashboard content arrives in Phase 4. */

import { LayoutDashboard } from 'lucide-react';
import { PlaceholderPage } from '../../components/PlaceholderPage.jsx';

export function DashboardPage() {
  return (
    <PlaceholderPage
      icon={LayoutDashboard}
      title="Dashboard"
      subtitle="Your learning overview will live here."
      cardTitle="Dashboard coming in Phase 4"
      description="This page will summarise your active learning plans, upcoming tasks, project overview, recent activity, quick actions and minimal weekly learning goal, all calculated from your saved data."
    />
  );
}
