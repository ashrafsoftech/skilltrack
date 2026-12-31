/* Active learning plans section on Dashboard (Phase 4 DESIGN.md 2A.3). */

import { Link } from 'react-router';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { getPlanProgress } from '../../lib/selectors.js';

export function ActivePlansSection({ plans, skills, topics }) {
  return (
    <section aria-labelledby="dashboard-active-plans-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2
          id="dashboard-active-plans-heading"
          className="text-lg font-semibold leading-[1.35] text-fg"
        >
          Active learning plans
        </h2>
        <Link
          to="/learning"
          aria-label="View all active learning plans"
          className="inline-flex min-h-10 items-center rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
        >
          View all
        </Link>
      </div>

      {plans.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-6 text-center">
          <p className="text-sm leading-[1.5] text-fg-muted">No active learning plans yet.</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/learning"
              className="inline-flex min-h-10 items-center rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
            >
              My Learning
            </Link>
            <Link
              to="/roadmaps"
              className="inline-flex min-h-10 items-center rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
            >
              Explore Roadmaps
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:gap-4">
          {plans.map((plan) => {
            const progress = getPlanProgress(plan, skills, topics);
            return (
              <article
                key={plan.id}
                className="relative rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-sm)] transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-[var(--shadow-hover)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="min-w-0 break-words text-base font-semibold leading-[1.4] text-fg">
                    <Link
                      to={`/learning/${plan.id}`}
                      className="after:absolute after:inset-0 after:rounded-[var(--radius-lg)] after:content-[''] hover:underline focus-visible:underline focus-visible:decoration-2 focus-visible:underline-offset-2"
                    >
                      {plan.title}
                    </Link>
                  </h3>
                  <span className="shrink-0 rounded-[6px] bg-surface-muted px-2 py-0.5 text-xs font-medium leading-[1.3] text-fg-muted">
                    {plan.category}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-fg-muted">Active</p>
                <div className="mt-3">
                  <ProgressBar
                    value={progress}
                    label={`${plan.title} progress`}
                    emptyLabel="No skills yet"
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
