/* Store integration tests for Phase 4 weekly-goal updates. */

import { describe, expect, it } from 'vitest';
import { BACKUP_KEY, DATA_KEY, THEME_KEY, createStorageAdapter } from '../storage/adapter.js';
import { createFakeEventTarget, createFakeStorage } from '../test/fakeStorage.js';
import { createAppStore } from './useAppStore.js';

function makeStore(storage, options = {}) {
  return createAppStore(createStorageAdapter(() => storage), options);
}

function readSaved(storage) {
  return JSON.parse(storage.read(DATA_KEY)).data;
}

describe('Phase 4 weekly goal through the store', () => {
  it('persists the weekly goal, preserves other settings and reloads it', () => {
    const storage = createFakeStorage();
    const store = makeStore(storage);
    const activityBefore = JSON.parse(JSON.stringify(store.getState().data.activity));

    store.getState().setWeeklyGoal(9);

    const saved = readSaved(storage);
    expect(saved.settings.weeklyGoal.target).toBe(9);
    expect(saved.settings.theme).toBe('system');
    expect(saved.settings.profile.name).toBe('');
    expect(saved.activity).toEqual(activityBefore);

    const reloaded = makeStore(createFakeStorage({ [DATA_KEY]: storage.read(DATA_KEY) }));
    expect(reloaded.getState().data.settings.weeklyGoal.target).toBe(9);
  });

  it('rejects an invalid target without changing state or saving', () => {
    const storage = createFakeStorage();
    const store = makeStore(storage);
    const dataBefore = store.getState().data;
    const writesBefore = storage.writes.length;

    expect(() => store.getState().setWeeklyGoal(100)).toThrow();
    expect(store.getState().data).toBe(dataBefore);
    expect(storage.writes).toHaveLength(writesBefore);
  });

  it('keeps newer-version data untouched while the goal changes in memory', () => {
    const rawNewer = '{"schemaVersion":99,"data":{"future":true}}';
    const storage = createFakeStorage({ [DATA_KEY]: rawNewer, [THEME_KEY]: 'dark' });
    const pageCloseTarget = createFakeEventTarget();
    const store = makeStore(storage, { pageCloseTarget });

    store.getState().setWeeklyGoal(3);
    expect(store.getState().data.settings.weeklyGoal.target).toBe(3);
    expect(store.getState().storageStatus).toBe('newer-version');
    pageCloseTarget.dispatch('pagehide');
    expect(storage.read(DATA_KEY)).toBe(rawNewer);
    expect(storage.read(THEME_KEY)).toBe('dark');
    expect(storage.read(BACKUP_KEY)).toBeNull();
    expect(storage.writes).toHaveLength(0);
  });
});
