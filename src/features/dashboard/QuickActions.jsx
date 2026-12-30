/* Quick actions on Dashboard (Phase 4 P4-D10). Opens existing shared create
   modals through callbacks; no new forms or routes. */

import { Plus } from 'lucide-react';
import { Button } from '../../components/Button.jsx';

export function QuickActions({ onNewPlan, onNewTask, onNewProject }) {
  return (
    <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
      <Button onClick={onNewPlan} className="w-full justify-center sm:w-auto">
        <Plus size={16} strokeWidth={2} aria-hidden="true" />
        New Plan
      </Button>
      <Button variant="secondary" onClick={onNewTask} className="w-full justify-center sm:w-auto">
        <Plus size={16} strokeWidth={2} aria-hidden="true" />
        New Task
      </Button>
      <Button variant="secondary" onClick={onNewProject} className="w-full justify-center sm:w-auto">
        <Plus size={16} strokeWidth={2} aria-hidden="true" />
        New Project
      </Button>
    </div>
  );
}
