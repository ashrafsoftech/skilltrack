/* Roadmap Preview page: shows a roadmap's full structure and lets the user add
   it to My Learning. Adding creates a user-owned copy and opens that plan. */

import { Link, useNavigate, useParams } from 'react-router';
import { ChevronLeft, Plus, SearchX } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { buttonClasses } from '../../components/buttonStyles.js';
import { CategoryPill } from '../../components/CategoryPill.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { getRoadmapById } from '../../data/roadmaps.js';
import { useAppStore } from '../../store/useAppStore.js';
import { getDifficultyTone, getRoadmapStats } from './roadmapDisplay.js';

export function RoadmapPreviewPage() {
  const { roadmapId } = useParams();
  const navigate = useNavigate();
  const roadmap = getRoadmapById(roadmapId);
  const createPlanFromRoadmap = useAppStore((state) => state.createPlanFromRoadmap);

  if (!roadmap) {
    return (
      <>
        <PageHeader title="Roadmap Preview" subtitle="A closer look at a recommended roadmap." />
        <EmptyState
          icon={SearchX}
          title="Roadmap not found"
          description="This roadmap does not exist. Browse the available roadmaps to find one to add to My Learning."
        >
          <Link to="/roadmaps" className={buttonClasses({ variant: 'primary' })}>
            Back to Explore Roadmaps
          </Link>
        </EmptyState>
      </>
    );
  }

  const { skillCount, topicCount } = getRoadmapStats(roadmap);

  function handleAdd() {
    const plan = createPlanFromRoadmap(roadmap);
    navigate(`/learning/${plan.id}`, {
      state: {
        toast: { message: `Added “${roadmap.title}” to My Learning.`, tone: 'success' },
      },
    });
  }

  return (
    <>
      <Link
        to="/roadmaps"
        className="mb-4 inline-flex min-h-10 items-center gap-1 rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-9"
      >
        <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
        Back to Explore Roadmaps
      </Link>

      <section className="mb-6 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-sm)] lg:p-7">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryPill>{roadmap.category}</CategoryPill>
              <StatusBadge tone={getDifficultyTone(roadmap.difficulty)}>
                {roadmap.difficulty}
              </StatusBadge>
            </div>
            <h1 className="mt-3 text-2xl font-bold leading-[1.25] tracking-[-0.02em] text-fg lg:text-[28px]">
              {roadmap.title}
            </h1>
            <p className="mt-2 max-w-[680px] text-sm leading-[1.5] text-fg-muted">
              {roadmap.description}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-fg-muted">
              <span>{skillCount} skills</span>
              <span aria-hidden="true">·</span>
              <span>{topicCount} topics</span>
              {roadmap.estimatedDuration ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{roadmap.estimatedDuration}</span>
                </>
              ) : null}
              <span aria-hidden="true">·</span>
              <span>Default start: Today</span>
            </div>
          </div>

          <Button size="md" onClick={handleAdd} className="w-full lg:w-auto lg:min-w-[190px]">
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Add to My Learning
          </Button>
        </div>
      </section>

      <section aria-labelledby="curriculum-heading">
        <h2
          id="curriculum-heading"
          className="text-lg font-semibold leading-[1.3] text-fg lg:text-xl"
        >
          Curriculum Outline
        </h2>
        <ol className="mt-4 flex flex-col gap-4">
          {roadmap.skills.map((skill, index) => (
            <li
              key={skill.title}
              className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-sm)]"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-surface-muted px-2 text-xs font-semibold tabular-nums text-fg-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="text-base font-semibold leading-[1.4] text-fg">{skill.title}</h3>
                <span className="text-xs font-medium text-fg-muted">
                  {skill.topics.length} topics
                </span>
              </div>
              <ul className="mt-3 flex list-disc flex-col gap-2 pl-4 text-sm leading-[1.5] text-fg-muted lg:pl-9">
                {skill.topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
