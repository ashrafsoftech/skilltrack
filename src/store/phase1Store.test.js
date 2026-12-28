/* Integration tests for Phase 1 actions through the real store and fake storage. */

import { describe, expect, it } from 'vitest';
import { ROADMAPS } from '../data/roadmaps.js';
import { BACKUP_KEY, DATA_KEY, THEME_KEY, createStorageAdapter } from '../storage/adapter.js';
import { createDefaultData } from '../storage/defaults.js';
import { createFakeEventTarget, createFakeStorage } from '../test/fakeStorage.js';
import { createAppStore } from './useAppStore.js';

function makeStore(storage, options = {}) {
  const adapter = createStorageAdapter(() => storage);
  const store = createAppStore(adapter, options);
  return { store, adapter };
}

function readSaved(storage) {
  return JSON.parse(storage.read(DATA_KEY)).data;
}

describe('Phase 1 actions through the store', () => {
  it('persists plan, skill and topic changes and reloads them', () => {
    const storage = createFakeStorage();
    const { store } = makeStore(storage);

    const plan = store.getState().createPlanFromRoadmap(ROADMAPS[0]);
    expect(plan.title).toBe('Frontend Development');
    expect(readSaved(storage).plans).toHaveLength(1);
    expect(readSaved(storage).activity).toHaveLength(1);

    store.getState().updatePlan(plan.id, { status: 'completed' });
    expect(readSaved(storage).plans[0].status).toBe('completed');

    const skill = store.getState().createSkill(plan.id, { title: 'My custom skill' });
    const topic = store.getState().createTopic(skill.id, { title: 'My custom topic' });
    store.getState().toggleTopicComplete(topic.id);

    const saved = readSaved(storage);
    expect(saved.skills.some((item) => item.id === skill.id)).toBe(true);
    expect(saved.topics.some((item) => item.id === topic.id && item.completed)).toBe(true);
    expect(saved.activity.some((entry) => entry.type === 'topic-completed')).toBe(true);

    // A fresh store over the same storage sees the saved data.
    const reloaded = makeStore(createFakeStorage({ [DATA_KEY]: storage.read(DATA_KEY) }));
    expect(reloaded.store.getState().data.plans[0].status).toBe('completed');
    expect(reloaded.store.getState().data.skills).toHaveLength(saved.skills.length);
  });

  it('deletes a plan through the store and removes its skills and topics from storage', () => {
    const storage = createFakeStorage();
    const { store } = makeStore(storage);
    const plan = store.getState().createPlanFromRoadmap(ROADMAPS[0]);

    store.getState().deletePlan(plan.id);

    const saved = readSaved(storage);
    expect(saved.plans).toHaveLength(0);
    expect(saved.skills).toHaveLength(0);
    expect(saved.topics).toHaveLength(0);
    expect(saved.activity).toHaveLength(1);
  });

  it('rejects an invalid update without changing state or saving', () => {
    const storage = createFakeStorage();
    const { store } = makeStore(storage);
    const plan = store.getState().createPlan({
      title: 'Plan',
      description: '',
      category: 'Frontend',
      startDate: '2026-12-27',
      targetDate: '2027-01-10',
    });
    const dataBefore = store.getState().data;
    const writesBefore = storage.writes.length;

    expect(() =>
      store.getState().updatePlan(plan.id, { startDate: '2027-02-01' })
    ).toThrow();

    expect(store.getState().data).toBe(dataBefore);
    expect(storage.writes).toHaveLength(writesBefore);
    expect(readSaved(storage).plans[0].startDate).toBe('2026-12-27');
  });

  it('keeps newer-version data untouched while Phase 1 actions work in memory', () => {
    const rawNewer = '{"schemaVersion":99,"data":{"future":true}}';
    const storage = createFakeStorage({ [DATA_KEY]: rawNewer, [THEME_KEY]: 'dark' });
    const pageCloseTarget = createFakeEventTarget();
    const { store } = makeStore(storage, { pageCloseTarget });

    const plan = store.getState().createPlanFromRoadmap(ROADMAPS[0]);
    expect(plan).toBeTruthy();
    expect(store.getState().data.plans).toHaveLength(1);
    expect(store.getState().storageStatus).toBe('newer-version');

    store.getState().toggleSkillComplete(store.getState().data.skills[0].id);
    pageCloseTarget.dispatch('pagehide');

    expect(storage.read(DATA_KEY)).toBe(rawNewer);
    expect(storage.read(THEME_KEY)).toBe('dark');
    expect(storage.read(BACKUP_KEY)).toBeNull();
    expect(storage.writes).toHaveLength(0);
    expect(store.getState().storageStatus).toBe('newer-version');
  });

  it('keeps validation of the existing theme action intact alongside new actions', () => {
    const storage = createFakeStorage();
    const { store } = makeStore(storage);
    store.getState().setTheme('dark');
    expect(readSaved(storage).settings.theme).toBe('dark');
    expect(storage.read(THEME_KEY)).toBe('dark');
    expect(createDefaultData().plans).toHaveLength(0);
  });
});
