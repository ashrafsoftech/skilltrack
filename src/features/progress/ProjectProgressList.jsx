/* Project progress list on Progress page (Phase 4 P4-D11).
   Uses existing calculated getProjectProgress and ProgressBar; not Recharts. */

import { Link } from 'react-router';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { getProjectProgress } from '../../lib/selectors.js';
import { ProjectStatusBadge } from '../projects/ProjectStatusBadge.jsx';

export function ProjectProgressList({ projects, tasks }) {
  return (
    <section aria-labelledby="progress-project-heading">
      <h2
        id="progress-project-heading"
        className="mb-3 text-lg font-semibold leading-[1.35] text-fg"
      >
        Project progress
      </h2>

      {projects.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-6 text-center">
          <p className="text-sm leading-[1.5] text-fg-muted">No projects yet.</p>
          <Link
            to="/projects"
            className="mt-3 inline-flex min-h-10 items-center rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
          >
            My Projects
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-sm)]">
          {projects.map((project) => {
            const progress = getProjectProgress(project, tasks);
            return (
              <li key={project.id} className="px-4 py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to={`/projects/${project.id}`}
                    className="inline-flex min-h-10 items-center break-words text-sm font-medium text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-0"
                  >
                    {project.title}
                  </Link>
                  <ProjectStatusBadge status={project.status} />
                </div>
                <div className="mt-2">
                  <ProgressBar
                    value={progress}
                    label={`${project.title} progress`}
                    emptyLabel="No tasks yet"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
