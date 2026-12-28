/* A router Link styled as a button (same styles as Button). */

import { Link } from 'react-router';
import { buttonClasses } from './buttonStyles.js';

export function ButtonLink({ to, variant = 'primary', size = 'md', className = '', children }) {
  return (
    <Link to={to} className={buttonClasses({ variant, size, className })}>
      {children}
    </Link>
  );
}
