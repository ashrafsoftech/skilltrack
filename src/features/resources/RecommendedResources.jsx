/* Read-only recommended resources cards for Learning Details.
   These are curated reference items, clearly separate from the user's resources.
   There is deliberately no Add to My Resources action. */

import { BookOpenText, ExternalLink } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { RESOURCE_TYPE_LABELS } from './resourceHelpers.js';

export function RecommendedResources({ recommendations }) {
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
      {recommendations.map((resource) => (
        <article
          key={resource.id}
          className="flex h-full flex-col rounded-[10px] border border-dashed border-border-strong bg-surface p-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="neutral" icon={BookOpenText}>
              {RESOURCE_TYPE_LABELS[resource.type] ?? resource.type}
            </StatusBadge>
            <StatusBadge tone="neutral">{resource.category}</StatusBadge>
          </div>
          <h3 className="mt-3 text-[15px] font-semibold leading-[1.4] text-fg">
            {resource.title}
          </h3>
          <p className="mt-1.5 text-[13px] leading-[1.5] text-fg-muted">
            {resource.description}
          </p>
          <div className="mt-4">
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-9"
            >
              Open Resource
              <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
