/* Store integration tests for Phase 2 task and resource actions. */

import { describe, expect, it } from 'vitest';
import { BACKUP_KEY, DATA_KEY, THEME_KEY, createStorageAdapter } from '../storage/adapter.js';
import { createDefaultData } from '../storage/defaults.js';
import { createFakeEventTarget, createFakeStorage } from '../test/fakeStorage.js';
import { createAppStore } from './useAppStore.js';

function makeStore(storage, options = {}) {
  return createAppStore(createStorageAdapter(() => storage), options);
}

function readSaved(storage) {
  return JSON.parse(storage.read(DATA_KEY)).data;
}

describe('Phase 2 actions through the store', () => {
  it('persists tasks and resources, reloads them and keeps newer-version protection', () => {
    const storage = createFakeStorage();
    const store = makeStore(storage);
    const plan = store.getState().createPlan({
      title: 'Plan',
      description: '',
      category: 'Frontend',
      startDate: '2026-12-28',
      targetDate: null,
    });

    const task = store.getState().createTask({
      title: 'Task one',
      dueDate: '2026-12-30',
      priority: 'high',
      planId: plan.id,
    });
    expect(readSaved(storage).tasks).toHaveLength(1);
    expect(readSaved(storage).activity.some((entry) => entry.type === 'task-created')).toBe(true);

    store.getState().toggleTaskComplete(task.id);
    expect(readSaved(storage).tasks[0].status).toBe('completed');
    expect(readSaved(storage).activity.some((entry) => entry.type === 'task-completed')).toBe(true);

    const resource = store.getState().createResource({
      title: 'Docs',
      type: 'documentation',
      url: 'https://react.dev',
      planId: plan.id,
    });
    store.getState().toggleResourceComplete(resource.id);
    expect(readSaved(storage).resources[0].status).toBe('completed');
    expect(readSaved(storage).activity.some((entry) => entry.type === 'resource-completed')).toBe(true);

    // Reload sees the persisted data.
    const reloaded = makeStore(createFakeStorage({ [DATA_KEY]: storage.read(DATA_KEY) }));
    expect(reloaded.getState().data.tasks).toHaveLength(1);
    expect(reloaded.getState().data.resources).toHaveLength(1);
  });

  it('rejects an invalid task update without changing state or saving', () => {
    const storage = createFakeStorage();
    const store = makeStore(storage);
    const task = store.getState().createTask({ title: 'Task' });
    const dataBefore = store.getState().data;
    const writesBefore = storage.writes.length;

    expect(() => store.getState().updateTask(task.id, { title: '   ' })).toThrow();
    expect(store.getState().data).toBe(dataBefore);
    expect(storage.writes).toHaveLength(writesBefore);
  });

  it('keeps newer-version data untouched while Phase 2 actions work in memory', () => {
    const rawNewer = '{"schemaVersion":99,"data":{"future":true}}';
    const storage = createFakeStorage({ [DATA_KEY]: rawNewer, [THEME_KEY]: 'dark' });
    const pageCloseTarget = createFakeEventTarget();
    const store = makeStore(storage, { pageCloseTarget });

    const task = store.getState().createTask({ title: 'In memory only' });
    expect(store.getState().data.tasks).toHaveLength(1);
    expect(store.getState().storageStatus).toBe('newer-version');
    pageCloseTarget.dispatch('pagehide');
    expect(storage.read(DATA_KEY)).toBe(rawNewer);
    expect(storage.read(THEME_KEY)).toBe('dark');
    expect(storage.read(BACKUP_KEY)).toBeNull();
    expect(storage.writes).toHaveLength(0);
    expect(task.title).toBe('In memory only');
  });

  it('cascades through the store deletePlan and removes resources/task links from storage', () => {
    const storage = createFakeStorage();
    const store = makeStore(storage);
    const plan = store.getState().createPlan({
      title: 'Plan',
      description: '',
      category: 'Frontend',
      startDate: '2026-12-28',
      targetDate: null,
    });
    store.getState().createResource({
      title: 'R',
      type: 'article',
      url: 'https://x',
      planId: plan.id,
    });
    store.getState().createTask({ title: 'T', planId: plan.id });
    store.getState().deletePlan(plan.id);

    const saved = readSaved(storage);
    expect(saved.resources).toHaveLength(0);
    expect(saved.tasks[0].planId).toBeNull();
    expect(createDefaultData().tasks).toHaveLength(0);
  });
});
