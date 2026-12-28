/* Small form-validation helpers shared by Phase 1 form components. */

// Turn a ZodError into a simple { fieldName: firstMessage } map for inline errors.
export function getFieldErrors(zodError) {
  const errors = {};
  for (const issue of zodError.issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

// Run a Zod schema with safeParse and return a predictable result for forms.
export function validateForm(schema, values) {
  const result = schema.safeParse(values);
  if (result.success) {
    return { success: true, data: result.data, errors: {} };
  }
  return { success: false, data: null, errors: getFieldErrors(result.error) };
}
