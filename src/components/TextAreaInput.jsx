/* Labeled multi-line textarea with inline validation messaging. */

import { FormField } from './FormField.jsx';
import { describedBy, fieldControlClasses } from './formStyles.js';

export function TextAreaInput({
  id,
  label,
  value,
  onChange,
  error = null,
  hint = null,
  required = false,
  rows = 4,
  placeholder = '',
}) {
  return (
    <FormField id={id} label={label} required={required} error={error} hint={hint}>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-required={required ? 'true' : undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={`${fieldControlClasses(Boolean(error))} min-h-[96px] resize-y py-2`}
      />
    </FormField>
  );
}
