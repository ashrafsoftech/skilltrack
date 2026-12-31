/* Roadmap card for the Explore Roadmaps grid (DESIGN.md section 2.2). */

import { Link } from 'react-router';
import { Button } from '../../components/Button.jsx';
import { buttonClasses } from '../../components/buttonStyles.js';
import { CategoryPill } from '../../components/CategoryPill.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { getDifficultyTone, getRoadmapStats } from './roadmapDisplay.js';

export function RoadmapCard({ roadmap, onAdd }) {
  const { skillCount, topicCount } = getRoadmapStats(roadmap);

  return (
    <article className="flex h-full flex-col rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-[var(--shadow-sm)] transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-[var(--shadow-hover)]">
      <div className="flex flex-wrap items-center gap-2">
        <CategoryPill>{roadmap.category}</CategoryPill>
        <StatusBadge tone={getDifficultyTone(roadmap.difficulty)}>{roadmap.difficulty}</StatusBadge>
      </div>

      <h2 className="mt-3 text-lg font-semibold leading-[1.3] text-fg lg:text-xl">
        {roadmap.title}
      </h2>
      <p className="mt-2 line-clamp-3 text-sm leading-[1.5] text-fg-muted">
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
      </div>

      <div className="mt-6 flex flex-row gap-2 border-t border-border pt-4 lg:mt-auto">
        <Link
          to={`/roadmaps/${roadmap.id}`}
          aria-label={`Preview ${roadmap.title}`}
          className={buttonClasses({
            variant: 'secondary',
            size: 'card',
            className: 'flex-1',
          })}
        >
          Preview
        </Link>
        <Button
          onClick={() => onAdd(roadmap)}
          size="card"
          className="flex-1"
          aria-label={`Add to My Learning: ${roadmap.title}`}
        >
          Add to My Learning
        </Button>
      </div>
    </article>
  );
}
