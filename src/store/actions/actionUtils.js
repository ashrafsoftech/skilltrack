/* Tiny helpers shared by the store action modules. */

// Ignore keys whose value is undefined so an update never clears a field by accident.
export function definedChanges(changes) {
  return Object.fromEntries(
    Object.entries(changes ?? {}).filter(([, value]) => value !== undefined)
  );
}
