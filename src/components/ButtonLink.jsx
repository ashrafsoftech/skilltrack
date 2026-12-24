/* A router Link styled as the primary button (DESIGN.md section 7). */

import { Link } from 'react-router';

export function ButtonLink({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex h-10 items-center justify-center rounded-[var(--radius-md)] bg-primary px-4 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {children}
    </Link>
  );
}
