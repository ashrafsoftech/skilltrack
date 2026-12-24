/* SkillTrack logo mark and wordmark (DESIGN.md section 2.1). */

import { Compass } from 'lucide-react';

export function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-primary text-primary-fg">
        <Compass size={16} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span className="text-base font-bold tracking-[-0.02em] text-fg">SkillTrack</span>
    </div>
  );
}
