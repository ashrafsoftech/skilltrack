/* Compact project badge shown on task cards and task details (Phase 3 D2). */

import { FolderKanban } from 'lucide-react';

export function TaskProjectBadge({ projectTitle }) {
  if (!projectTitle) {
    return null;
  }

  const label = `Project: ${projectTitle}`;

  return (
    <span
      title={label}
      className="inline-flex max-w-full items-center gap-1 rounded-[6px] bg-surface-muted px-2 py-0.5 text-xs font-medium leading-[1.3] text-fg"
    >
      <FolderKanban size={12} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </span>
  );
}
