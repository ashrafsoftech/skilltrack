/* Unit tests for the Phase 3 project delete confirmation wording. */

import { describe, expect, it } from 'vitest';
import { getProjectDeleteMessage } from './deleteMessages.js';

describe('getProjectDeleteMessage', () => {
  const project = { id: 'p1', title: 'Portfolio' };

  it('keeps concise honest wording when no tasks are assigned', () => {
    const message = getProjectDeleteMessage(project, []);
    expect(message).toBe(
      'Are you sure you want to delete “Portfolio”? This removes the project while preserving your activity history.'
    );
    expect(getProjectDeleteMessage(project, [{ id: 't1', projectId: 'p2' }])).toBe(message);
  });

  it('states that assigned tasks and their associations are kept when tasks exist', () => {
    const one = getProjectDeleteMessage(project, [
      { id: 't1', projectId: 'p1' },
      { id: 't2', projectId: 'p2' },
    ]);
    expect(one).toMatch(/1 assigned task will keep all its details and learning links/);
    expect(one).toMatch(/only its project link cleared/);
    expect(one).toMatch(/Activity history is preserved/);

    const many = getProjectDeleteMessage(project, [
      { id: 't1', projectId: 'p1' },
      { id: 't2', projectId: 'p1' },
    ]);
    expect(many).toMatch(/2 assigned tasks will keep all their details and learning links/);
  });
});
