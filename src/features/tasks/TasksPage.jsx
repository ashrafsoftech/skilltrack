/* My Tasks page (/tasks): task list, filters, sorting, overdue/upcoming
   indicators and task create/edit/details/delete dialogs. */

import { useMemo, useState } from 'react';
import { ListTodo, Plus } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { SelectInput } from '../../components/SelectInput.jsx';
import { Toast } from '../../components/Toast.jsx';
import { useToast } from '../../components/useToast.js';
import { getTodayString } from '../../lib/dates.js';
import {
  filterTasks,
  getOverdueTasks,
  getUpcomingTasks,
  sortTasks,
} from '../../lib/selectors.js';
import { useAppStore } from '../../store/useAppStore.js';
import { TaskCard } from './TaskCard.jsx';
import { TaskDetailsModal } from './TaskDetailsModal.jsx';
import { TaskFormModal } from './TaskFormModal.jsx';
import { getTaskLinkLabel, getTaskProjectTitle } from './taskHelpers.js';

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
];

export function TasksPage() {
  const tasks = useAppStore((state) => state.data.tasks);
  const plans = useAppStore((state) => state.data.plans);
  const skills = useAppStore((state) => state.data.skills);
  const topics = useAppStore((state) => state.data.topics);
  const projects = useAppStore((state) => state.data.projects);
  const createTask = useAppStore((state) => state.createTask);
  const updateTask = useAppStore((state) => state.updateTask);
  const deleteTask = useAppStore((state) => state.deleteTask);
  const toggleTaskComplete = useAppStore((state) => state.toggleTaskComplete);

  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [sortKey, setSortKey] = useState('due-asc');
  const [formState, setFormState] = useState({ open: false, mode: 'create', task: null });
  const [detailsTaskId, setDetailsTaskId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { toast, showToast, dismiss } = useToast();

  const todayString = getTodayString();
  const plansById = useMemo(() => new Map(plans.map((plan) => [plan.id, plan])), [plans]);
  const skillsById = useMemo(() => new Map(skills.map((skill) => [skill.id, skill])), [skills]);
  const topicsById = useMemo(() => new Map(topics.map((topic) => [topic.id, topic])), [topics]);
  const projectsById = useMemo(
    () => new Map(projects.map((project) => [project.id, project])),
    [projects]
  );

  const overdueCount = getOverdueTasks(tasks, todayString).length;
  const upcomingCount = getUpcomingTasks(tasks, todayString).length;
  const pendingCount = tasks.filter((task) => task.status === 'pending').length;

  const hasActiveFilters =
    statusFilter !== 'all' || priorityFilter !== 'all' || planFilter !== 'all';
  const visibleTasks = sortTasks(
    filterTasks(tasks, { status: statusFilter, priority: priorityFilter, planId: planFilter }),
    sortKey
  );

  const detailsTask = tasks.find((task) => task.id === detailsTaskId) ?? null;

  function clearFilters() {
    setStatusFilter('all');
    setPriorityFilter('all');
    setPlanFilter('all');
  }

  function closeForm() {
    setFormState((previous) => ({ ...previous, open: false }));
  }

  function handleFormSubmit(values) {
    if (formState.mode === 'edit' && formState.task) {
      updateTask(formState.task.id, values);
      showToast(`Updated task “${values.title}”.`);
    } else {
      createTask(values);
      showToast(`Created task “${values.title}”.`);
    }
    closeForm();
  }

  function handleConfirmDelete() {
    if (!deleteTarget) {
      return;
    }
    deleteTask(deleteTarget.id);
    showToast(`Deleted task “${deleteTarget.title}”.`);
    if (detailsTaskId === deleteTarget.id) {
      setDetailsTaskId(null);
    }
    setDeleteTarget(null);
  }

  function handleToggleComplete(taskId) {
    toggleTaskComplete(taskId);
  }

  return (
    <>
      <PageHeader
        title="My Tasks"
        subtitle="Manage your learning tasks, deadlines, and priorities."
        actions={
          <Button
            className="w-full justify-center lg:w-auto"
            onClick={() => setFormState({ open: true, mode: 'create', task: null })}
          >
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            New Task
          </Button>
        }
      />

      <section aria-label="Task summary" className="mb-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
        {[
          { label: 'Total Tasks', value: tasks.length, tone: 'neutral' },
          { label: 'Pending', value: pendingCount, tone: 'neutral' },
          { label: 'Overdue', value: overdueCount, tone: overdueCount > 0 ? 'danger' : 'neutral' },
          { label: 'Upcoming (7d)', value: upcomingCount, tone: upcomingCount > 0 ? 'warning' : 'neutral' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-[10px] border border-border bg-surface p-4 shadow-[var(--shadow-sm)]"
          >
            <p className="text-xs font-medium text-fg-muted">{item.label}</p>
            <p
              className={`mt-1 text-2xl font-bold tabular-nums ${
                item.tone === 'danger'
                  ? 'text-danger'
                  : item.tone === 'warning'
                    ? 'text-warning'
                    : 'text-fg'
              }`}
            >
              {item.value}
            </p>
          </div>
        ))}
      </section>

      <section
        aria-label="Task filters and sorting"
        className="mb-5 rounded-[10px] border border-border bg-surface p-3 shadow-[var(--shadow-sm)] lg:p-4"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:gap-3">
          <div className="w-full lg:w-auto lg:flex-none">
            <p className="mb-1.5 text-xs font-medium text-fg-muted">Status</p>
            <div
              role="group"
              aria-label="Filter tasks by status"
              className="inline-flex w-full rounded-[var(--radius-md)] border border-border bg-surface p-1 lg:w-auto"
            >
              {STATUS_FILTERS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={statusFilter === option.value}
                  onClick={() => setStatusFilter(option.value)}
                  className={`h-10 flex-1 rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:h-8 lg:flex-none ${
                    statusFilter === option.value
                      ? 'bg-primary-subtle text-primary'
                      : 'text-fg-muted hover:bg-surface-muted hover:text-fg'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile: selects sit in a 2-column grid under the full-width Status */}
          <div className="grid grid-cols-2 gap-2 lg:contents">
            <div className="min-w-0">
              <SelectInput
                id="task-filter-priority"
                label="Priority"
                value={priorityFilter}
                onChange={setPriorityFilter}
                options={[
                  { value: 'all', label: 'All Priorities' },
                  { value: 'high', label: 'High' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'low', label: 'Low' },
                ]}
              />
            </div>
            <div className="min-w-0">
              <SelectInput
                id="task-filter-plan"
                label="Plan"
                value={planFilter}
                onChange={setPlanFilter}
                options={[
                  { value: 'all', label: 'All Plans' },
                  ...plans.map((plan) => ({ value: plan.id, label: plan.title })),
                ]}
              />
            </div>
            <div className="col-span-2 min-w-0 lg:col-auto lg:ml-auto">
              <SelectInput
                id="task-sort"
                label="Sort by"
                value={sortKey}
                onChange={setSortKey}
                options={[
                  { value: 'due-asc', label: 'Due Date (Earliest)' },
                  { value: 'priority', label: 'Priority (High → Low)' },
                  { value: 'created', label: 'Created Date (Newest)' },
                ]}
              />
            </div>
          </div>

          {hasActiveFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="self-start lg:self-end"
            >
              Clear Filters
            </Button>
          ) : null}
        </div>
      </section>

      {tasks.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="No tasks yet"
          description="Create a task to plan your next learning activity and set an optional deadline."
        >
          <Button onClick={() => setFormState({ open: true, mode: 'create', task: null })}>
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            New Task
          </Button>
        </EmptyState>
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="No tasks match your filters"
          description="Try a different status, priority or plan, or clear the filters to see every task."
        >
          <Button variant="secondary" onClick={clearFilters}>
            Clear Filters
          </Button>
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-3">
          {visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              todayString={todayString}
              linkLabel={getTaskLinkLabel(task, plansById, skillsById, topicsById)}
              projectTitle={getTaskProjectTitle(task, projectsById)}
              onToggleComplete={() => handleToggleComplete(task.id)}
              onView={() => setDetailsTaskId(task.id)}
              onEdit={() => setFormState({ open: true, mode: 'edit', task })}
              onDelete={() => setDeleteTarget(task)}
            />
          ))}
        </div>
      )}

      <TaskFormModal
        isOpen={formState.open}
        mode={formState.mode}
        task={formState.task}
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />
      <TaskDetailsModal
        task={detailsTask}
        todayString={todayString}
        linkLabel={detailsTask ? getTaskLinkLabel(detailsTask, plansById, skillsById, topicsById) : ''}
        projectTitle={detailsTask ? getTaskProjectTitle(detailsTask, projectsById) : null}
        onClose={() => setDetailsTaskId(null)}
        onToggleComplete={handleToggleComplete}
        onEdit={(task) => {
          setDetailsTaskId(null);
          setFormState({ open: true, mode: 'edit', task });
        }}
        onDelete={(task) => {
          setDetailsTaskId(null);
          setDeleteTarget(task);
        }}
      />
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={deleteTarget ? `Delete task “${deleteTarget.title}”?` : 'Delete task?'}
        confirmLabel="Delete Task"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      >
        {deleteTarget
          ? 'This will permanently remove the task. Your learning plans, skills, topics and activity history are kept.'
          : null}
      </ConfirmDialog>
      <Toast toast={toast} onDismiss={dismiss} />
    </>
  );
}
