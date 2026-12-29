/* Project status pill pairing the shared StatusBadge tones with an icon. */

import { CheckCircle2, Circle, Clock, PauseCircle } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { getProjectStatusTone, PROJECT_STATUS_LABELS } from './projectHelpers.js';

const STATUS_ICONS = {
  planned: Circle,
  'in-progress': Clock,
  'on-hold': PauseCircle,
  completed: CheckCircle2,
};

export function ProjectStatusBadge({ status }) {
  const Icon = STATUS_ICONS[status] ?? Circle;
  return (
    <StatusBadge tone={getProjectStatusTone(status)} icon={Icon}>
      {PROJECT_STATUS_LABELS[status] ?? status}
    </StatusBadge>
  );
}
