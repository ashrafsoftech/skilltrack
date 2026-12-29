/* Read-only recommended resources section for Learning Details (Phase 2).
   Recommended items are curated static data matched by plan category. */

import { RecommendedResources } from '../resources/RecommendedResources.jsx';

export function RecommendedResourcesSection({ plan, recommendations }) {
  return (
    <section aria-labelledby="recommended-heading" className="mt-8">
      <div className="mb-4 flex flex-wrap items-baseline gap-2">
        <h2
          id="recommended-heading"
          className="text-lg font-semibold leading-[1.3] text-fg lg:text-xl"
        >
          Recommended Resources
        </h2>
        <span className="text-[13px] text-fg-muted">Curated for {plan.category}</span>
      </div>

      {recommendations.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-dashed border-border-strong bg-surface px-6 py-6 text-sm text-fg-muted">
          No curated recommendations available for this category yet.
        </div>
      ) : (
        <RecommendedResources recommendations={recommendations} />
      )}
    </section>
  );
}
