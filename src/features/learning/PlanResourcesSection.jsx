/* Additive resources section for Learning Details (Phase 2).
   Lists the current plan's user resources and lets the plan owner add, edit,
   complete and delete them. Recommended resources are handled separately. */

import { BookOpen, Plus } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { ResourceCard } from '../resources/ResourceCard.jsx';
import { getResourceAssociationLabel } from '../resources/resourceHelpers.js';

export function PlanResourcesSection({
  resources,
  skillsById,
  topicsById,
  onAdd,
  onEdit,
  onDelete,
  onToggle,
}) {
  return (
    <section aria-labelledby="resources-heading" className="mt-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 id="resources-heading" className="text-lg font-semibold leading-[1.3] text-fg lg:text-xl">
            Resources
          </h2>
          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium text-fg-muted">
            {resources.length}
          </span>
        </div>
        <Button size="sm" variant="secondary" onClick={onAdd}>
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Add Resource
        </Button>
      </div>

      {resources.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-dashed border-border-strong bg-surface px-6 py-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-fg-muted">
            <BookOpen size={24} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-base font-semibold leading-[1.4] text-fg">
            No resources added yet
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-[1.5] text-fg-muted">
            Add videos, articles, documentation or personal notes to keep useful material
            with this plan.
          </p>
          <Button size="sm" className="mt-4" onClick={onAdd}>
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Add Resource
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
          {resources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              associationLabel={getResourceAssociationLabel(resource, skillsById, topicsById)}
              onToggleComplete={() => onToggle(resource.id)}
              onEdit={() => onEdit(resource)}
              onDelete={() => onDelete(resource)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
