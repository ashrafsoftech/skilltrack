/* The empty starting data for a first launch or after unreadable saved data.
   createDefaultData returns a fresh object each time so callers can change it safely. */

export function createDefaultData() {
  return {
    plans: [],
    skills: [],
    topics: [],
    tasks: [],
    resources: [],
    projects: [],
    activity: [],
    settings: {
      // System is the default theme for new users.
      theme: 'system',
      profile: { name: '' },
      // Default target: five completed learning tasks per week (one per weekday).
      weeklyGoal: { target: 5 },
      reminders: { enabled: true },
      // Reserved for later phases.
      learningPreferences: {},
    },
  };
}
