/* Navigation links shared by the sidebar and the mobile drawer.
   Active links get aria-current="page" from React Router's NavLink. */

import { NavLink } from 'react-router';
import { PRIMARY_NAV_ITEMS, SECONDARY_NAV_ITEMS } from '../navigation.js';

function navItemClasses(isActive, mobile) {
  return [
    'flex items-center gap-2.5 rounded-[var(--radius-md)] px-3 text-sm transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary',
    mobile ? 'h-11' : 'h-[38px]',
    isActive
      ? 'bg-primary-subtle font-semibold text-primary'
      : 'font-medium text-fg-muted hover:bg-surface-muted hover:text-fg',
  ].join(' ');
}

function NavItem({ item, mobile, onNavigate }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      // Dashboard matches only "/" so it is not active on every page.
      end={item.to === '/'}
      onClick={onNavigate}
      className={({ isActive }) => navItemClasses(isActive, mobile)}
    >
      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
      <span className="truncate">{item.label}</span>
    </NavLink>
  );
}

export function NavLinks({ mobile = false, onNavigate, pinSecondary = false }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        {PRIMARY_NAV_ITEMS.map((item) => (
          <NavItem key={item.to} item={item} mobile={mobile} onNavigate={onNavigate} />
        ))}
      </div>
      <div
        className={
          pinSecondary ? 'mt-auto flex flex-col gap-1 pt-2' : 'flex flex-col gap-1'
        }
      >
        <div className="mx-2 my-2 h-px bg-border" role="separator" />
        {SECONDARY_NAV_ITEMS.map((item) => (
          <NavItem key={item.to} item={item} mobile={mobile} onNavigate={onNavigate} />
        ))}
      </div>
    </>
  );
}
