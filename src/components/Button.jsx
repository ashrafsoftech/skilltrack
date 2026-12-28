/* Reusable action button with the Phase 1 variants from DESIGN.md section 7.1. */

import { buttonClasses } from './buttonStyles.js';

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ref = null,
  ...props
}) {
  return (
    <button ref={ref} type={type} className={buttonClasses({ variant, size, className })} {...props}>
      {children}
    </button>
  );
}
