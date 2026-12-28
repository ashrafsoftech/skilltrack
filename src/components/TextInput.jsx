/* Labeled single-line text input with inline validation messaging. */

import { FormField } from './FormField.jsx';
import { describedBy, fieldControlClasses } from './formStyles.js';

export function TextInput({
  id,
  label,
  value,
  onChange,
  error = null,
  hint = null,
  required = false,
  type = 'text',
  placeholder = '',
  autoComplete = 'off',
  inputRef = null,
}) {
  return (
    <FormField id={id} label={label} required={required} error={error} hint={hint}>
      <input
        ref={inputRef}
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-required={required ? 'true' : undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={`${fieldControlClasses(Boolean(error))} h-10`}
      />
    </FormField>
  );
}
