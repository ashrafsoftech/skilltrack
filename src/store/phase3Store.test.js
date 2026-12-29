/* Store integration tests for Phase 3 project actions and task project links. */

import { describe, expect, it } from 'vitest';
import { BACKUP_KEY, DATA_KEY, THEME_KEY, createStorageAdapter } from '../storage/adapter.js';
import { createFakeEventTarget, createFakeStorage } from '../test/fakeStorage.js';
import { createAppStore } from './useAppStore.js';

const SAVED_NOW = '2026-12-29T10:00:00.000Z';

function makeStore(storage, options = {}) {
  return createAppStore(createStorageAdapter(() => storage), options);
}

function readSaved(storage) {
  return JSON.parse(storage.read(DATA_KEY)).data;
}

function makeSavedEnvelope({ projectId = null, taskProjectId = null } = {}) {
  const data = {
    plans: [],
    skills: [],
    topics: [],
    tasks: [],
    resources: [],
    projects: [],
    activity: [],
    settings: {
      theme: 'system',
      profile: { name: '' },
      weeklyGoal: { target: 5 },
      reminders: { enabled: true },
      learningPreferences: {},
    },
  };
  if (projectId) {
    data.projects.push({
      id: projectId,
      title: 'Saved project',
      description: '',
      startDate: '2026-12-01',
      targetDate: null,
      status: 'in-progress',
      technologies: ['React'],
      repoUrl: null,
      liveUrl: null,
      createdAt: SAVED_NOW,
      updatedAt: SAVED_NOW,
    });
  }
  if (taskProjectId) {
    data.tasks.push({
      id: 'saved-task',
      title: 'Saved task',
      description: '',
      dueDate: null,
      priority: 'medium',
      status: 'pending',
      completedAt: null,
      planId: null,
      skillId: null,
      topicId: null,
      projectId: taskProjectId,
      createdAt: SAVED_NOW,
    });
  }
  return JSON.stringify({ schemaVersion: 1, data });
}

describe('Phase 3 actions through the store', () => {
  it('persists projects and task project links, reloads them and logs correct activity', () => {
    const storage = createFakeStorage();
    const store = makeStore(storage);

    const project = store.getState().createProject({
      title: 'Portfolio',
      description: 'Personal site',
      startDate: '2026-12-29',
      targetDate: null,
      technologies: 'React, vite',
      repoUrl: '',
      liveUrl: '',
    });
    expect(project.technologies).toEqual(['React', 'vite']);
    expect(readSaved(storage).projects).toHaveLength(1);
    expect(readSaved(storage).activity.map((entry) => entry.type)).toEqual(['project-created']);

    const task = store.getState().createTask({ title: 'Build hero', projectId: project.id });
    expect(readSaved(storage).tasks[0].projectId).toBe(project.id);

    store.getState().updateProject(project.id, { status: 'completed' });
    expect(readSaved(storage).projects[0].status).toBe('completed');
    expect(readSaved(storage).activity.map((entry) => entry.type)).toEqual([
      'project-created',
      'task-created',
      'project-completed',
    ]);

    // Reload sees the project and task assignment.
    const reloaded = makeStore(createFakeStorage({ [DATA_KEY]: storage.read(DATA_KEY) }));
    expect(reloaded.getState().data.projects).toHaveLength(1);
    expect(reloaded.getState().data.tasks[0].projectId).toBe(project.id);
    expect(reloaded.getState().data.tasks[0].id).toBe(task.id);
  });

  it('preserves existing saved Task.projectId through load and unrelated updates', () => {
    const raw = makeSavedEnvelope({ projectId: 'p-1', taskProjectId: 'p-1' });
    const storage = createFakeStorage({ [DATA_KEY]: raw });
    const store = makeStore(storage);

    const loadedTask = store.getState().data.tasks[0];
    expect(loadedTask.projectId).toBe('p-1');

    store.getState().updateTask('saved-task', { title: 'Edited saved task' });
    expect(store.getState().data.tasks[0].title).toBe('Edited saved task');
    expect(store.getState().data.tasks[0].projectId).toBe('p-1');
    expect(readSaved(storage).tasks[0].projectId).toBe('p-1');
  });

  it('deleteProject through the store clears only matching project links and keeps tasks/activity', () => {
    const storage = createFakeStorage();
    const store = makeStore(storage);
    const project = store.getState().createProject({
      title: 'Delete me',
      startDate: '2026-12-29',
    });
    store.getState().createTask({ title: 'Assigned', projectId: project.id });
    store.getState().createTask({ title: 'Unassigned' });
    const taskId = store.getState().data.tasks[0].id;
    const activityBefore = JSON.parse(JSON.stringify(store.getState().data.activity));

    store.getState().deleteProject(project.id);

    const saved = readSaved(storage);
    expect(saved.projects).toHaveLength(0);
    expect(saved.tasks).toHaveLength(2);
    expect(saved.tasks.find((task) => task.id === taskId).projectId).toBeNull();
    expect(saved.tasks.find((task) => task.title === 'Unassigned').projectId).toBeNull();
    expect(saved.activity).toEqual(activityBefore);
  });

  it('keeps newer-version data untouched while project actions work in memory', () => {
    const rawNewer = '{"schemaVersion":99,"data":{"future":true}}';
    const storage = createFakeStorage({ [DATA_KEY]: rawNewer, [THEME_KEY]: 'dark' });
    const pageCloseTarget = createFakeEventTarget();
    const store = makeStore(storage, { pageCloseTarget });

    store.getState().createProject({ title: 'In memory only', startDate: '2026-12-29' });
    expect(store.getState().data.projects).toHaveLength(1);
    expect(store.getState().storageStatus).toBe('newer-version');
    pageCloseTarget.dispatch('pagehide');
    expect(storage.read(DATA_KEY)).toBe(rawNewer);
    expect(storage.read(THEME_KEY)).toBe('dark');
    expect(storage.read(BACKUP_KEY)).toBeNull();
    expect(storage.writes).toHaveLength(0);
  });
});
