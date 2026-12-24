/* ID generation for SkillTrack.
   All new entity IDs go through this helper so a future backend can change
   the format in one place. */

export function createId() {
  return crypto.randomUUID();
}
