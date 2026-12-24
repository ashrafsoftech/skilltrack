/* My Tasks route placeholder. Task management arrives in Phase 2. */

import { ListTodo } from 'lucide-react';
import { PlaceholderPage } from '../../components/PlaceholderPage.jsx';

export function TasksPage() {
  return (
    <PlaceholderPage
      icon={ListTodo}
      title="My Tasks"
      subtitle="Plan and track your learning activities."
      cardTitle="Task management arrives in Phase 2"
      description="This page will let you create, complete, filter and sort tasks with due dates, priorities and links to learning plans, skills and projects."
    />
  );
}
