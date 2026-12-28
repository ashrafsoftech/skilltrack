/* Labeled date input. Values are "YYYY-MM-DD" strings in the local calendar. */

import { FormField } from './FormField.jsx';
import { describedBy, fieldControlClasses } from './formStyles.js';

export function DateInput({
  id,
  label,
  value,
  onChange,
  error = null,
  hint = null,
  required = false,
}) {
  return (
    <FormField id={id} label={label} required={required} error={error} hint={hint}>
      <input
        id={id}
        type="date"
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        aria-required={required ? 'true' : undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={`${fieldControlClasses(Boolean(error))} h-10`}
      />
    </FormField>
  );
}
