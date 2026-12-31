/* Project card on My Projects (Phase 3 DESIGN.md section 7B).
   The title link is stretched over the card so the whole card opens the project,
   while external links and Edit/Delete buttons stay above it and clickable. */

import { Link } from 'react-router';
import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { getProjectProgress } from '../../lib/selectors.js';
import { getProjectTaskStats, formatProjectDate } from './projectHelpers.js';
import { ProjectStatusBadge } from './ProjectStatusBadge.jsx';

export function ProjectCard({ project, tasks, onEdit, onDelete }) {
  const progress = getProjectProgress(project, tasks);
  const { total, completed } = getProjectTaskStats(project, tasks);
  const valueLabel =
    progress === null
      ? null
      : `${progress}% (${completed}/${total} ${total === 1 ? 'task' : 'tasks'})`;

  return (
    <article className="relative flex h-full flex-col rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-sm)] transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-[var(--shadow-hover)]">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 break-words text-base font-semibold leading-[1.4] text-fg">
          <Link
            to={`/projects/${project.id}`}
            className="after:absolute after:inset-0 after:rounded-[var(--radius-lg)] after:content-[''] hover:underline focus-visible:underline focus-visible:decoration-2 focus-visible:underline-offset-2"
          >
            {project.title}
          </Link>
        </h3>
        <span className="shrink-0">
          <ProjectStatusBadge status={project.status} />
        </span>
      </div>

      {project.description ? (
        <p className="mt-1 line-clamp-2 text-sm leading-[1.5] text-fg-muted">
          {project.description}
        </p>
      ) : null}

      <div className="mt-3">
        <ProgressBar
          value={progress}
          label={`${project.title} progress`}
          emptyLabel="No tasks yet"
          valueLabel={valueLabel}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-muted">
        <span>Started {formatProjectDate(project.startDate)}</span>
        {project.targetDate ? (
          <span>• Target {formatProjectDate(project.targetDate)}</span>
        ) : null}
      </div>

      {project.technologies.length > 0 ? (
        <ul
          role="list"
          aria-label={`Technologies for ${project.title}`}
          className="mt-3 flex flex-wrap gap-1.5"
        >
          {project.technologies.map((technology) => (
            <li
              key={technology}
              role="listitem"
              className="max-w-[140px] truncate rounded-[var(--radius-sm)] bg-surface-muted px-2 py-0.5 text-xs font-medium leading-[1.3] text-fg-muted"
            >
              {technology}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="relative z-10 mt-auto flex items-center justify-between gap-3 border-t border-border pt-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Repository for ${project.title} (opens in new tab)`}
              className="inline-flex min-h-10 items-center gap-1 truncate rounded-[var(--radius-sm)] text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-8"
            >
              Repo
              <ExternalLink size={12} strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : null}
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Live site for ${project.title} (opens in new tab)`}
              className="inline-flex min-h-10 items-center gap-1 truncate rounded-[var(--radius-sm)] text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-8"
            >
              Live
              <ExternalLink size={12} strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(project)}
            aria-label={`Edit ${project.title}`}
          >
            <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
          <Button
            variant="dangerIcon"
            size="icon"
            onClick={() => onDelete(project)}
            aria-label={`Delete ${project.title}`}
          >
            <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
}
