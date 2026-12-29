/* Unit tests for the Phase 3 projectInputSchema and projectId task input. */

import { describe, expect, it } from 'vitest';
import { getLinkOwnershipErrors } from '../lib/linkValidation.js';
import { createDefaultData } from './defaults.js';
import { projectInputSchema, projectSchema, taskInputSchema } from './schema.js';

const validProject = {
  title: 'Portfolio',
  description: 'Personal site',
  startDate: '2026-12-29',
  targetDate: '2027-01-15',
  status: 'planned',
  technologies: 'React, JavaScript',
  repoUrl: 'https://github.com/example/portfolio',
  liveUrl: 'https://example.com',
};

describe('projectInputSchema', () => {
  it('accepts valid input and trims title, URLs and technologies', () => {
    const result = projectInputSchema.parse({
      ...validProject,
      title: '  Portfolio  ',
      technologies: ' React , Vite,  ',
      repoUrl: '  https://github.com/example/portfolio  ',
      liveUrl: '  https://example.com  ',
    });
    expect(result.title).toBe('Portfolio');
    expect(result.technologies).toEqual(['React', 'Vite']);
    expect(result.repoUrl).toBe('https://github.com/example/portfolio');
    expect(result.liveUrl).toBe('https://example.com');
  });

  it('rejects an empty or whitespace-only title', () => {
    for (const title of ['', '   ']) {
      const result = projectInputSchema.safeParse({ ...validProject, title });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Title is required.');
      }
    }
  });

  it('requires a valid start date and rejects invalid dates', () => {
    expect(projectInputSchema.safeParse({ ...validProject, startDate: '' }).success).toBe(false);
    expect(projectInputSchema.safeParse({ ...validProject, startDate: '29-12-2026' }).success).toBe(
      false
    );
    expect(projectInputSchema.safeParse({ ...validProject, startDate: '2026-13-40' }).success).toBe(
      false
    );
  });

  it('treats blank or missing targetDate as null and accepts targetDate equal to startDate', () => {
    expect(projectInputSchema.parse({ ...validProject, targetDate: '' }).targetDate).toBeNull();
    expect(projectInputSchema.parse({ ...validProject, targetDate: null }).targetDate).toBeNull();
    expect(
      projectInputSchema.safeParse({ ...validProject, targetDate: validProject.startDate }).success
    ).toBe(true);
  });

  it('rejects targetDate before startDate using date-only string comparison', () => {
    const result = projectInputSchema.safeParse({
      ...validProject,
      startDate: '2027-01-01',
      targetDate: '2026-12-31',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['targetDate']);
      expect(result.error.issues[0].message).toBe(
        'Target date must be on or after the start date.'
      );
    }
  });

  it('keeps the date ordering rule out of the project entity schema', () => {
    const entity = {
      id: 'project-1',
      title: 'Saved project',
      description: '',
      startDate: '2027-01-01',
      targetDate: '2026-12-31',
      status: 'planned',
      technologies: [],
      repoUrl: null,
      liveUrl: null,
      createdAt: '2026-12-29T10:00:00.000Z',
      updatedAt: '2026-12-29T10:00:00.000Z',
    };
    // Previously saved entity data remains valid; only new input is checked.
    expect(projectSchema.safeParse(entity).success).toBe(true);
  });

  it('defaults status to planned and description to an empty string', () => {
    const input = { ...validProject };
    delete input.status;
    delete input.description;
    const result = projectInputSchema.parse(input);
    expect(result.status).toBe('planned');
    expect(result.description).toBe('');
  });

  it('rejects an unknown project status', () => {
    expect(projectInputSchema.safeParse({ ...validProject, status: 'archived' }).success).toBe(false);
  });

  it('normalizes technologies: trims, removes empties, dedupes case-insensitively and keeps first capitalization', () => {
    const result = projectInputSchema.parse({
      ...validProject,
      technologies: ' React , react, REACT ,  Vite,,  ,Node, node ',
    });
    expect(result.technologies).toEqual(['React', 'Vite', 'Node']);

    const fromArray = projectInputSchema.parse({
      ...validProject,
      technologies: ['  CSS ', 'css', '', 'HTML'],
    });
    expect(fromArray.technologies).toEqual(['CSS', 'HTML']);

    const missing = projectInputSchema.parse({ ...validProject, technologies: undefined });
    expect(missing.technologies).toEqual([]);
    const { technologies } = validProject;
    expect(technologies).toBeDefined();
    const withoutTechnologies = { ...validProject };
    delete withoutTechnologies.technologies;
    expect(projectInputSchema.parse(withoutTechnologies).technologies).toEqual([]);
  });

  it('trims repoUrl/liveUrl, converts blank/whitespace to null and stores non-empty values without URL validation', () => {
    const blank = projectInputSchema.parse({
      ...validProject,
      repoUrl: '   ',
      liveUrl: '',
    });
    expect(blank.repoUrl).toBeNull();
    expect(blank.liveUrl).toBeNull();

    const loose = projectInputSchema.parse({
      ...validProject,
      repoUrl: 'not a valid url',
      liveUrl: 'example.com/demo',
    });
    expect(loose.repoUrl).toBe('not a valid url');
    expect(loose.liveUrl).toBe('example.com/demo');
  });
});

describe('taskInputSchema projectId support', () => {
  it('accepts an optional nullable projectId and normalizes blank to null', () => {
    expect(taskInputSchema.parse({ title: 'Task' }).projectId).toBeNull();
    expect(taskInputSchema.parse({ title: 'Task', projectId: '' }).projectId).toBeNull();
    expect(taskInputSchema.parse({ title: 'Task', projectId: null }).projectId).toBeNull();
    expect(taskInputSchema.parse({ title: 'Task', projectId: 'p-1' }).projectId).toBe('p-1');
  });

  it('reports an unknown project link through ownership validation', () => {
    const data = createDefaultData();
    expect(getLinkOwnershipErrors(data, { projectId: 'missing' })).toEqual({
      projectId: 'Selected project was not found.',
    });
  });
});
