/* Progress page (/progress): lifetime and weekly summaries, Recharts weekly
   learning-activity chart, plan/project progress lists and goal indicator
   (Phase 4 P4-D11). All values come from stored data via selectors. */

import { Link } from 'react-router';
import { PageHeader } from '../../components/PageHeader.jsx';
import { WeeklyGoalSummary } from '../../components/WeeklyGoalSummary.jsx';
import { getTodayString } from '../../lib/dates.js';
import {
  getWeeklyActivity,
  getWeeklyGoalProgress,
} from '../../lib/selectors.js';
import { useAppStore } from '../../store/useAppStore.js';
import { PlanProgressList } from './PlanProgressList.jsx';
import { ProgressSummaryCards } from './ProgressSummaryCards.jsx';
import { ProjectProgressList } from './ProjectProgressList.jsx';
import { WeeklyActivityChart } from './WeeklyActivityChart.jsx';

export function ProgressPage() {
  const plans = useAppStore((state) => state.data.plans);
  const skills = useAppStore((state) => state.data.skills);
  const topics = useAppStore((state) => state.data.topics);
  const tasks = useAppStore((state) => state.data.tasks);
  const projects = useAppStore((state) => state.data.projects);
  const settings = useAppStore((state) => state.data.settings);

  const todayString = getTodayString();
  const completedPlansCount = plans.filter((plan) => plan.status === 'completed').length;
  const activePlansCount = plans.filter((plan) => plan.status === 'active').length;
  const completedSkillsCount = skills.filter((skill) => skill.completed).length;
  const completedTasksCount = tasks.filter((task) => task.status === 'completed').length;
  const weeklyGoal = getWeeklyGoalProgress(tasks, settings, todayString);
  const weeklyActivity = getWeeklyActivity(tasks, todayString);

  return (
    <>
      <PageHeader
        title="Progress"
        subtitle="Overview of your learning plans, completed skills, tasks, and weekly activity."
      />

      <div className="flex flex-col gap-5">
        <ProgressSummaryCards
          completedPlansCount={completedPlansCount}
          activePlansCount={activePlansCount}
          completedSkillsCount={completedSkillsCount}
          completedTasksCount={completedTasksCount}
        />

        <section
          aria-labelledby="progress-weekly-goal-heading"
          className="rounded-[var(--radius-lg)] border border-border bg-surface px-4 py-4 shadow-[var(--shadow-sm)] lg:px-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="progress-weekly-goal-heading"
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
          <div className="mt-3">
            <WeeklyGoalSummary count={weeklyGoal.count} target={weeklyGoal.target} />
          </div>
        </section>

        <WeeklyActivityChart activity={weeklyActivity} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-6">
          <PlanProgressList plans={plans} skills={skills} topics={topics} />
          <ProjectProgressList projects={projects} tasks={tasks} />
        </div>
      </div>
    </>
  );
}
