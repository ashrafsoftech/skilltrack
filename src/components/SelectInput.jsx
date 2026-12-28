/* Labeled select control with inline validation messaging. */

import { FormField } from './FormField.jsx';
import { describedBy, fieldControlClasses } from './formStyles.js';

export function SelectInput({
  id,
  label,
  value,
  onChange,
  options,
  error = null,
  hint = null,
  required = false,
}) {
  return (
    <FormField id={id} label={label} required={required} error={error} hint={hint}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-required={required ? 'true' : undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={`${fieldControlClasses(Boolean(error))} h-10 cursor-pointer`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  );
}
