/* Project overview section on Dashboard (Phase 4 DESIGN.md 2A.4). */

import { Link } from 'react-router';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { getProjectProgress } from '../../lib/selectors.js';
import { ProjectStatusBadge } from '../projects/ProjectStatusBadge.jsx';

export function ProjectOverviewSection({ projects, tasks }) {
  return (
    <section aria-labelledby="dashboard-project-overview-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2
          id="dashboard-project-overview-heading"
          className="text-lg font-semibold leading-[1.35] text-fg"
        >
          Project overview
        </h2>
        <Link
          to="/projects"
          aria-label="View all projects"
          className="inline-flex min-h-10 items-center rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
        >
          View all
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-6 text-center">
          <p className="text-sm leading-[1.5] text-fg-muted">No active projects.</p>
          <Link
            to="/projects"
            className="mt-3 inline-flex min-h-10 items-center rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
          >
            My Projects
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {projects.map((project) => {
            const progress = getProjectProgress(project, tasks);
            return (
              <article
                key={project.id}
                className="relative rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-sm)] transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-[var(--shadow-hover)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="min-w-0 break-words text-[15px] font-semibold leading-[1.4] text-fg">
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
                <div className="mt-3">
                  <ProgressBar
                    value={progress}
                    label={`${project.title} progress`}
                    emptyLabel="No tasks yet"
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
