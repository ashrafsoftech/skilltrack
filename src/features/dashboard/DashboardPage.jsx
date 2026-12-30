/* Dashboard page (/): welcome, overview cards, active plans, upcoming tasks,
   project overview, weekly goal, recent activity and quick actions (Phase 4). */

import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { Toast } from '../../components/Toast.jsx';
import { useToast } from '../../components/useToast.js';
import { WeeklyGoalSummary } from '../../components/WeeklyGoalSummary.jsx';
import { getTodayString } from '../../lib/dates.js';
import {
  getOverdueTasks,
  getUpcomingTasks,
  getWeeklyGoalProgress,
  sortTasks,
} from '../../lib/selectors.js';
import { useAppStore } from '../../store/useAppStore.js';
import { PlanFormModal } from '../learning/PlanFormModal.jsx';
import { ProjectFormModal } from '../projects/ProjectFormModal.jsx';
import { TaskDetailsModal } from '../tasks/TaskDetailsModal.jsx';
import { TaskFormModal } from '../tasks/TaskFormModal.jsx';
import { getTaskLinkLabel, getTaskProjectTitle } from '../tasks/taskHelpers.js';
import { ActivePlansSection } from './ActivePlansSection.jsx';
import { OverviewCards } from './OverviewCards.jsx';
import { ProjectOverviewSection } from './ProjectOverviewSection.jsx';
import { QuickActions } from './QuickActions.jsx';
import { RecentActivitySection } from './RecentActivitySection.jsx';
import { UpcomingTasksSection } from './UpcomingTasksSection.jsx';
import {
  getDashboardActivePlans,
  getDashboardProjects,
  getDashboardRecentActivity,
  getWelcomeMessage,
} from './dashboardHelpers.js';

export function DashboardPage() {
  const plans = useAppStore((state) => state.data.plans);
  const skills = useAppStore((state) => state.data.skills);
  const topics = useAppStore((state) => state.data.topics);
  const tasks = useAppStore((state) => state.data.tasks);
  const projects = useAppStore((state) => state.data.projects);
  const activity = useAppStore((state) => state.data.activity);
  const settings = useAppStore((state) => state.data.settings);

  const createPlan = useAppStore((state) => state.createPlan);
  const createTask = useAppStore((state) => state.createTask);
  const updateTask = useAppStore((state) => state.updateTask);
  const deleteTask = useAppStore((state) => state.deleteTask);
  const toggleTaskComplete = useAppStore((state) => state.toggleTaskComplete);
  const createProject = useAppStore((state) => state.createProject);

  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({ open: false, mode: 'create', task: null });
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

  const activePlansCount = plans.filter((plan) => plan.status === 'active').length;
  const pendingTasksCount = tasks.filter((task) => task.status === 'pending').length;
  const overdueTasksCount = getOverdueTasks(tasks, todayString).length;
  const activeProjectsCount = projects.filter((project) => project.status !== 'completed').length;

  const activePlans = getDashboardActivePlans(plans);
  const upcomingTasks = sortTasks(getUpcomingTasks(tasks, todayString), 'due-asc').slice(0, 5);
  const overviewProjects = getDashboardProjects(projects);
  const recentActivity = getDashboardRecentActivity(activity);
  const weeklyGoal = getWeeklyGoalProgress(tasks, settings, todayString);

  const detailsTask = tasks.find((task) => task.id === detailsTaskId) ?? null;

  function handlePlanSubmit(values) {
    createPlan(values);
    setPlanModalOpen(false);
    showToast(`Created plan “${values.title}”.`);
  }

  function handleProjectSubmit(values) {
    createProject(values);
    setProjectModalOpen(false);
    showToast(`Created project “${values.title}”.`);
  }

  function handleTaskSubmit(values) {
    if (taskForm.mode === 'edit' && taskForm.task) {
      updateTask(taskForm.task.id, values);
      showToast(`Updated task “${values.title}”.`);
    } else {
      createTask(values);
      showToast(`Created task “${values.title}”.`);
    }
    setTaskForm((previous) => ({ ...previous, open: false, task: null }));
  }

  function handleConfirmDeleteTask() {
    if (!deleteTarget) return;
    deleteTask(deleteTarget.id);
    showToast(`Deleted task “${deleteTarget.title}”.`);
    setDeleteTarget(null);
  }

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={getWelcomeMessage(settings)}
        actions={
          <QuickActions
            onNewPlan={() => setPlanModalOpen(true)}
            onNewTask={() => setTaskForm({ open: true, mode: 'create', task: null })}
            onNewProject={() => setProjectModalOpen(true)}
          />
        }
      />

      <div className="flex flex-col gap-6">
        <OverviewCards
          activePlansCount={activePlansCount}
          pendingTasksCount={pendingTasksCount}
          overdueTasksCount={overdueTasksCount}
          activeProjectsCount={activeProjectsCount}
        />

        <ActivePlansSection plans={activePlans} skills={skills} topics={topics} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-6">
          <UpcomingTasksSection
            tasks={upcomingTasks}
            todayString={todayString}
            plansById={plansById}
            skillsById={skillsById}
            topicsById={topicsById}
            projectsById={projectsById}
            onView={setDetailsTaskId}
          />
          <ProjectOverviewSection projects={overviewProjects} tasks={tasks} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-6">
          <section aria-labelledby="dashboard-weekly-goal-heading">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2
                id="dashboard-weekly-goal-heading"
                className="text-lg font-semibold leading-[1.35] text-fg"
              >
                Weekly learning goal
              </h2>
              <Link
                to="/settings"
                className="inline-flex min-h-10 items-center rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
              >
                Configure
              </Link>
            </div>
            <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-sm)]">
              <WeeklyGoalSummary count={weeklyGoal.count} target={weeklyGoal.target} />
            </div>
          </section>

          <RecentActivitySection activity={recentActivity} />
        </div>
      </div>

      <PlanFormModal
        isOpen={planModalOpen}
        mode="create"
        onClose={() => setPlanModalOpen(false)}
        onSubmit={handlePlanSubmit}
      />
      <TaskFormModal
        isOpen={taskForm.open}
        mode={taskForm.mode}
        task={taskForm.task}
        onClose={() => setTaskForm((previous) => ({ ...previous, open: false, task: null }))}
        onSubmit={handleTaskSubmit}
      />
      <ProjectFormModal
        isOpen={projectModalOpen}
        mode="create"
        onClose={() => setProjectModalOpen(false)}
        onSubmit={handleProjectSubmit}
      />
      <TaskDetailsModal
        task={detailsTask}
        todayString={todayString}
        linkLabel={
          detailsTask ? getTaskLinkLabel(detailsTask, plansById, skillsById, topicsById) : ''
        }
        projectTitle={detailsTask ? getTaskProjectTitle(detailsTask, projectsById) : null}
        onClose={() => setDetailsTaskId(null)}
        onToggleComplete={toggleTaskComplete}
        onEdit={(task) => {
          setDetailsTaskId(null);
          setTaskForm({ open: true, mode: 'edit', task });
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
        onConfirm={handleConfirmDeleteTask}
      >
        {deleteTarget
          ? 'This will permanently remove the task. Your learning plans, skills, topics and activity history are kept.'
          : null}
      </ConfirmDialog>
      <Toast toast={toast} onDismiss={dismiss} />
    </>
  );
}
