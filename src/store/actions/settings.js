/* Pure settings actions for SkillTrack.
   Phase 4 adds the editable weekly learning goal while keeping the existing
   settings shape and all other settings fields untouched. */

import { weeklyGoalInputSchema } from '../../storage/schema.js';

export function updateWeeklyGoal(data, target) {
  const parsed = weeklyGoalInputSchema.parse({ target });

  return {
    ...data,
    settings: {
      ...data.settings,
      weeklyGoal: {
        ...data.settings.weeklyGoal,
        target: parsed.target,
      },
    },
  };
}
