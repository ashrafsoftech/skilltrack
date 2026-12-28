/* Desktop sidebar: brand header and navigation (DESIGN.md section 2.1).
   Hidden below 1024px, where the mobile top bar and drawer take over. */

import { BrandMark } from './BrandMark.jsx';
import { NavLinks } from './NavLinks.jsx';

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 border-r border-border bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      <div className="flex h-16 items-center border-b border-border px-5">
        <BrandMark />
      </div>
      <nav
        aria-label="Main navigation"
        className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4"
      >
        <NavLinks pinSecondary />
      </nav>
    </aside>
  );
}
