/* Shared display helpers for resources. */

export const RESOURCE_TYPE_LABELS = {
  video: 'Video',
  article: 'Article',
  documentation: 'Documentation',
  tutorial: 'Tutorial',
  note: 'Note',
};

export const RESOURCE_TYPE_OPTIONS = [
  { value: 'video', label: 'Video' },
  { value: 'article', label: 'Article' },
  { value: 'documentation', label: 'Documentation' },
  { value: 'tutorial', label: 'Tutorial' },
  { value: 'note', label: 'Note' },
];

export function getResourceAssociationLabel(resource, skillsById, topicsById) {
  if (resource.topicId && topicsById.has(resource.topicId)) {
    return `Topic: ${topicsById.get(resource.topicId).title}`;
  }
  if (resource.skillId && skillsById.has(resource.skillId)) {
    return `Skill: ${skillsById.get(resource.skillId).title}`;
  }
  return 'Plan';
}
