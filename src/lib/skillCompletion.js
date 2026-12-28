/* Shared skill-completion rules (TECHNICAL_PLAN.md section 6 / Phase 1 Step 3).
   syncSkillCompletion is the one place that decides a skill's completed state.
   It is a pure function: inputs are the skill, its topics and the timestamp `now`
   supplied by the calling action. It never reads the clock, store or localStorage.

   `action` is an optional intent:
   - 'toggle-skill' (used by toggleSkillComplete): the skill's own checkbox is the
     trigger, so case A toggles it and case B bulk-sets all its topics.
   - 'sync' (default, used after topic changes and deletes): derive the skill's
     state from its topics; with no topics, leave the skill exactly as it is
     (case C: deleting the last remaining topic preserves its state). */

export function syncSkillCompletion(skill, topics, now, action = 'sync') {
  const hasTopics = topics.length > 0;

  if (action === 'toggle-skill') {
    if (!hasTopics) {
      // Case A: simple tracking, the skill's own checkbox toggles it.
      if (skill.completed) {
        return {
          skill: { ...skill, completed: false, completedAt: null },
          topics: [],
        };
      }
      return {
        skill: { ...skill, completed: true, completedAt: now },
        topics: [],
      };
    }

    // Case B: detailed tracking, the skill checkbox bulk-sets all topics.
    if (skill.completed) {
      return {
        skill: { ...skill, completed: false, completedAt: null },
        topics: topics.map((topic) => ({ ...topic, completed: false, completedAt: null })),
      };
    }

    return {
      skill: { ...skill, completed: true, completedAt: now },
      // Already-complete topics keep their original completedAt.
      topics: topics.map((topic) =>
        topic.completed ? { ...topic } : { ...topic, completed: true, completedAt: now }
      ),
    };
  }

  // Case C: no topics left. Keep completed and completedAt exactly as they were.
  if (!hasTopics) {
    return {
      skill: { ...skill },
      topics: [],
    };
  }

  const allTopicsComplete = topics.every((topic) => topic.completed);

  if (allTopicsComplete) {
    // Complete the skill if it was incomplete; keep the original completedAt if it was already complete.
    if (skill.completed) {
      return {
        skill: { ...skill },
        topics: topics.map((topic) => ({ ...topic })),
      };
    }
    return {
      skill: { ...skill, completed: true, completedAt: now },
      topics: topics.map((topic) => ({ ...topic })),
    };
  }

  // At least one topic is incomplete, so the skill is incomplete.
  if (!skill.completed && skill.completedAt === null) {
    return {
      skill: { ...skill },
      topics: topics.map((topic) => ({ ...topic })),
    };
  }
  return {
    skill: { ...skill, completed: false, completedAt: null },
    topics: topics.map((topic) => ({ ...topic })),
  };
}
