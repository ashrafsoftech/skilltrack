/* Unit tests for the static recommended resources data and matching rule. */

import { describe, expect, it } from 'vitest';
import {
  getRecommendedResourcesForPlan,
  RECOMMENDED_RESOURCES,
  RECOMMENDED_RESOURCE_CATEGORIES,
} from './recommendedResources.js';

describe('recommended resources', () => {
  it('contains valid frozen Frontend, Backend and Design recommendations', () => {
    expect(RECOMMENDED_RESOURCE_CATEGORIES).toEqual(['Frontend', 'Backend', 'Design']);
    expect(RECOMMENDED_RESOURCES.length).toBeGreaterThanOrEqual(6);
    expect(Object.isFrozen(RECOMMENDED_RESOURCES)).toBe(true);
    expect(Object.isFrozen(RECOMMENDED_RESOURCES[0])).toBe(true);
    for (const resource of RECOMMENDED_RESOURCES) {
      expect(typeof resource.id).toBe('string');
      expect(typeof resource.title).toBe('string');
      expect(typeof resource.description).toBe('string');
      expect(['video', 'article', 'documentation', 'tutorial', 'note']).toContain(resource.type);
      expect(resource.url.startsWith('http')).toBe(true);
      expect(RECOMMENDED_RESOURCE_CATEGORIES).toContain(resource.category);
    }
    expect(() => {
      RECOMMENDED_RESOURCES[0].title = 'Changed';
    }).toThrow(TypeError);
  });

  it('matches plan category case-insensitively after trimming and returns an honest empty list otherwise', () => {
    const frontend = getRecommendedResourcesForPlan({ category: '  frontend ' });
    expect(frontend.length).toBeGreaterThan(0);
    expect(frontend.every((resource) => resource.category === 'Frontend')).toBe(true);

    const backend = getRecommendedResourcesForPlan({ category: 'BACKEND' });
    expect(backend.length).toBeGreaterThan(0);
    expect(backend.every((resource) => resource.category === 'Backend')).toBe(true);

    expect(getRecommendedResourcesForPlan({ category: 'Design' }).length).toBeGreaterThan(0);
    expect(getRecommendedResourcesForPlan({ category: 'Mathematics' })).toEqual([]);
    expect(getRecommendedResourcesForPlan({ category: '' })).toEqual([]);
    expect(getRecommendedResourcesForPlan(null)).toEqual([]);
  });
});
