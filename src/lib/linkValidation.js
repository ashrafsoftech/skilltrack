/* Ownership checks for task and resource links.
   The Zod schemas already enforce the link hierarchy (topic requires skill,
   skill requires plan). These checks make sure the referenced items exist and
   that the parent-child relationship is correct. Tasks may also link to an
   independent project (Phase 3). */

export function getLinkOwnershipErrors(data, links = {}) {
  const errors = {};
  const planId = links.planId ?? null;
  const skillId = links.skillId ?? null;
  const topicId = links.topicId ?? null;
  const projectId = links.projectId ?? null;
  const plans = data.plans ?? [];
  const skills = data.skills ?? [];
  const topics = data.topics ?? [];
  const projects = data.projects ?? [];

  if (planId !== null) {
    if (!plans.some((plan) => plan.id === planId)) {
      errors.planId = 'Selected plan was not found.';
    }
  }

  if (skillId !== null) {
    const skill = skills.find((item) => item.id === skillId);
    if (!skill) {
      errors.skillId = 'Selected skill was not found.';
    } else if (planId === null) {
      errors.skillId = 'A skill link requires a plan link.';
    } else if (skill.planId !== planId) {
      errors.skillId = 'Selected skill does not belong to the selected plan.';
    }
  }

  if (topicId !== null) {
    const topic = topics.find((item) => item.id === topicId);
    if (!topic) {
      errors.topicId = 'Selected topic was not found.';
    } else if (skillId === null) {
      errors.topicId = 'A topic link requires a skill link.';
    } else if (topic.skillId !== skillId) {
      errors.topicId = 'Selected topic does not belong to the selected skill.';
    }
  }

  if (projectId !== null) {
    if (!projects.some((project) => project.id === projectId)) {
      errors.projectId = 'Selected project was not found.';
    }
  }

  return errors;
}

export function assertLinkOwnership(data, links) {
  const errors = getLinkOwnershipErrors(data, links);
  const firstMessage = Object.values(errors)[0];
  if (firstMessage) {
    throw new Error(firstMessage);
  }
}
