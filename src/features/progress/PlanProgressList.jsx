/* Plan progress list on Progress page (Phase 4 P4-D11).
   Uses existing calculated getPlanProgress and ProgressBar; not Recharts. */

import { Link } from 'react-router';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { getPlanProgress } from '../../lib/selectors.js';

export function PlanProgressList({ plans, skills, topics }) {
  return (
    <section aria-labelledby="progress-plan-heading">
      <h2 id="progress-plan-heading" className="mb-3 text-lg font-semibold leading-[1.35] text-fg">
        Plan progress
      </h2>

      {plans.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-6 text-center">
          <p className="text-sm leading-[1.5] text-fg-muted">No learning plans yet.</p>
          <Link
            to="/learning"
            className="mt-3 inline-flex min-h-10 items-center rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
          >
            My Learning
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-sm)]">
          {plans.map((plan) => {
            const progress = getPlanProgress(plan, skills, topics);
            return (
              <li key={plan.id} className="px-4 py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to={`/learning/${plan.id}`}
                    className="inline-flex min-h-10 items-center break-words text-sm font-medium text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-0"
                  >
                    {plan.title}
                  </Link>
                  <span className="text-xs text-fg-muted">
                    {plan.status === 'completed' ? 'Completed' : 'Active'}
                  </span>
                </div>
                <div className="mt-2">
                  <ProgressBar
                    value={progress}
                    label={`${plan.title} progress`}
                    emptyLabel="No skills yet"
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
