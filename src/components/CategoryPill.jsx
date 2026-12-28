/* Small category pill used on plan and roadmap cards (DESIGN.md section 2.1). */

export function CategoryPill({ children }) {
  return (
    <span className="inline-flex items-center rounded-full bg-primary-subtle px-2.5 py-0.5 text-xs font-medium leading-[1.3] text-primary">
      {children}
    </span>
  );
}
