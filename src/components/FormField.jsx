/* Label, optional hint and visible validation message wrapper for form controls.
   Errors pair an icon and text with danger colour (never colour alone). */

import { AlertCircle } from 'lucide-react';

export function FormField({ id, label, required = false, error = null, hint = null, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium leading-[1.3] text-fg">
        {label}
        {required ? (
          <span className="ml-0.5 text-danger" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs leading-[1.4] text-fg-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1 flex items-start gap-1.5 text-xs leading-[1.4] text-danger">
          <AlertCircle size={14} strokeWidth={2} className="mt-px shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
