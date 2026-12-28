/* Unit tests for the Phase 1 Zod input schemas and date rules. */

import { describe, expect, it } from 'vitest';
import {
  planCreateInputSchema,
  planFieldsSchema,
  skillCreateInputSchema,
  skillEditableFieldsSchema,
  topicInputSchema,
} from './schema.js';

describe('plan input validation', () => {
  const validInput = {
    title: 'Learn React',
    description: 'Frontend fundamentals',
    category: 'Frontend',
    startDate: '2026-12-24',
    targetDate: '2027-01-15',
  };

  it('accepts valid plan input and trims title and category', () => {
    const result = planCreateInputSchema.parse({
      ...validInput,
      title: '  Learn React  ',
      category: '  Frontend  ',
    });
    expect(result.title).toBe('Learn React');
    expect(result.category).toBe('Frontend');
  });

  it('rejects a whitespace-only or empty title', () => {
    for (const title of ['', '   ']) {
      const result = planCreateInputSchema.safeParse({ ...validInput, title });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Title is required.');
      }
    }
  });

  it('rejects a whitespace-only or empty category', () => {
    for (const category of ['', '   ']) {
      const result = planCreateInputSchema.safeParse({ ...validInput, category });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Category is required.');
      }
    }
  });

  it('rejects invalid date strings', () => {
    expect(planCreateInputSchema.safeParse({ ...validInput, startDate: '2026-13-40' }).success).toBe(
      false
    );
    expect(planCreateInputSchema.safeParse({ ...validInput, startDate: '24-12-2026' }).success).toBe(
      false
    );
    expect(
      planCreateInputSchema.safeParse({ ...validInput, targetDate: '2027-02-30' }).success
    ).toBe(false);
  });

  it('accepts targetDate equal to startDate', () => {
    expect(
      planCreateInputSchema.safeParse({ ...validInput, targetDate: '2026-12-24' }).success
    ).toBe(true);
  });

  it('rejects a target date one day before the start date with a clear message', () => {
    const result = planCreateInputSchema.safeParse({ ...validInput, targetDate: '2026-12-23' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['targetDate']);
      expect(result.error.issues[0].message).toBe(
        'Target date must be on or after the start date.'
      );
    }
  });

  it('treats an empty or missing target date as null', () => {
    expect(planCreateInputSchema.parse({ ...validInput, targetDate: '' }).targetDate).toBeNull();
    expect(planCreateInputSchema.parse({ ...validInput, targetDate: null }).targetDate).toBeNull();
    const { targetDate, ...withoutTarget } = validInput;
    expect(targetDate).toBeDefined();
    expect(planCreateInputSchema.parse(withoutTarget).targetDate).toBeNull();
  });

  it('defaults description to an empty string', () => {
    const { description, ...withoutDescription } = validInput;
    expect(description).toBeDefined();
    expect(planCreateInputSchema.parse(withoutDescription).description).toBe('');
  });

  it('validates dates across month and year boundaries as calendar strings', () => {
    expect(
      planCreateInputSchema.safeParse({
        ...validInput,
        startDate: '2026-12-31',
        targetDate: '2027-01-01',
      }).success
    ).toBe(true);
    expect(
      planCreateInputSchema.safeParse({
        ...validInput,
        startDate: '2027-01-01',
        targetDate: '2026-12-31',
      }).success
    ).toBe(false);
  });

  it('requires a valid status in planFieldsSchema and accepts both statuses', () => {
    const base = {
      title: 'Plan',
      description: '',
      category: 'Frontend',
      startDate: '2026-12-24',
      targetDate: null,
    };
    expect(planFieldsSchema.safeParse({ ...base, status: 'active' }).success).toBe(true);
    expect(planFieldsSchema.safeParse({ ...base, status: 'completed' }).success).toBe(true);
    expect(planFieldsSchema.safeParse({ ...base, status: 'archived' }).success).toBe(false);
    expect(planFieldsSchema.safeParse(base).success).toBe(false);
  });
});

describe('skill input validation', () => {
  it('requires a non-empty trimmed title and accepts an optional valid target date', () => {
    const result = skillCreateInputSchema.parse({
      title: '  Components  ',
      targetDate: '2027-02-01',
    });
    expect(result.title).toBe('Components');
    expect(result.description).toBe('');
    expect(result.targetDate).toBe('2027-02-01');
    expect(skillCreateInputSchema.safeParse({ title: '   ' }).success).toBe(false);
  });

  it('rejects an invalid skill target date', () => {
    expect(skillCreateInputSchema.safeParse({ title: 'Skill', targetDate: '2027-13-01' }).success).toBe(
      false
    );
  });

  it('accepts empty or null targetDate as null and does not constrain dates against the plan', () => {
    expect(skillCreateInputSchema.parse({ title: 'Skill', targetDate: '' }).targetDate).toBeNull();
    expect(skillEditableFieldsSchema.parse({ title: 'Skill', description: '', targetDate: null }).targetDate).toBeNull();
    expect(
      skillEditableFieldsSchema.safeParse({
        title: 'Skill',
        description: '',
        targetDate: '2020-01-01',
      }).success
    ).toBe(true);
  });

  it('rejects whitespace-only titles in skillEditableFieldsSchema', () => {
    expect(
      skillEditableFieldsSchema.safeParse({ title: ' ', description: '', targetDate: null }).success
    ).toBe(false);
  });
});

describe('topic input validation', () => {
  it('requires a non-empty trimmed title', () => {
    expect(topicInputSchema.parse({ title: '  Props and state  ' }).title).toBe('Props and state');
    expect(topicInputSchema.safeParse({ title: '' }).success).toBe(false);
    expect(topicInputSchema.safeParse({ title: '   ' }).success).toBe(false);
  });
});
