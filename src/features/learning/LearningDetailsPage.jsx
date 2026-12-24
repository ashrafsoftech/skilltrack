/* Learning Details route placeholder. Plan skills and topics arrive in Phase 1. */

import { ListChecks } from 'lucide-react';
import { PlaceholderPage } from '../../components/PlaceholderPage.jsx';

export function LearningDetailsPage() {
  return (
    <PlaceholderPage
      icon={ListChecks}
      title="Learning Details"
      subtitle="Skills and topics for this learning plan."
      cardTitle="Plan details arrive in Phase 1"
      description="This page will show a plan's skills and topics, simple and detailed tracking, optional deadlines and calculated progress."
    />
  );
}
