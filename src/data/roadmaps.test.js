/* Unit tests for the static roadmap data. */

import { describe, expect, it } from 'vitest';
import { getRoadmapById, ROADMAPS } from './roadmaps.js';

describe('roadmap data', () => {
  it('contains the three required roadmaps with real starting content', () => {
    expect(ROADMAPS.map((roadmap) => roadmap.id)).toEqual([
      'frontend-development',
      'backend-development',
      'ui-ux-design',
    ]);
    expect(ROADMAPS.map((roadmap) => roadmap.title)).toEqual([
      'Frontend Development',
      'Backend Development',
      'UI/UX Design',
    ]);
  });

  it('gives every roadmap the required metadata and ordered skills/topics', () => {
    for (const roadmap of ROADMAPS) {
      expect(typeof roadmap.id).toBe('string');
      expect(typeof roadmap.title).toBe('string');
      expect(typeof roadmap.description).toBe('string');
      expect(typeof roadmap.category).toBe('string');
      expect(['Beginner', 'Intermediate', 'Advanced']).toContain(roadmap.difficulty);
      expect(typeof roadmap.estimatedDuration).toBe('string');
      expect(roadmap.skills.length).toBeGreaterThanOrEqual(3);
      expect(roadmap.skills.length).toBeLessThanOrEqual(5);
      for (const skill of roadmap.skills) {
        expect(typeof skill.title).toBe('string');
        expect(skill.topics.length).toBeGreaterThanOrEqual(2);
        expect(skill.topics.length).toBeLessThanOrEqual(4);
        for (const topic of skill.topics) {
          expect(typeof topic).toBe('string');
        }
      }
    }
  });

  it('is recursively frozen so accidental changes throw', () => {
    expect(Object.isFrozen(ROADMAPS)).toBe(true);
    expect(Object.isFrozen(ROADMAPS[0])).toBe(true);
    expect(Object.isFrozen(ROADMAPS[0].skills)).toBe(true);
    expect(Object.isFrozen(ROADMAPS[0].skills[0])).toBe(true);
    expect(Object.isFrozen(ROADMAPS[0].skills[0].topics)).toBe(true);
    expect(() => {
      ROADMAPS[0].title = 'Changed';
    }).toThrow(TypeError);
  });

  it('finds a roadmap by id and returns null for an unknown id', () => {
    expect(getRoadmapById('backend-development').title).toBe('Backend Development');
    expect(getRoadmapById('missing')).toBeNull();
  });
});
