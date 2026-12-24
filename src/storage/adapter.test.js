/* Unit tests for the storage adapter: every storage situation from
   TECHNICAL_PLAN.md section 7 is covered with injected fake storage. */

import { describe, expect, it } from 'vitest';
import {
  BACKUP_KEY,
  createStorageAdapter,
  DATA_KEY,
  THEME_KEY,
} from './adapter.js';
import { createDefaultData } from './defaults.js';
import { createFakeStorage, makeEnvelopeText } from '../test/fakeStorage.js';

function dataWithTheme(theme) {
  const data = createDefaultData();
  data.settings.theme = theme;
  return data;
}

function dataWithTitle(title) {
  const data = createDefaultData();
  data.settings.profile.name = title;
  return data;
}

describe('first launch and valid saved data', () => {
  it('starts with defaults and status ok when storage is empty', () => {
    const storage = createFakeStorage();
    const adapter = createStorageAdapter(() => storage);

    const result = adapter.load();

    expect(result.status).toBe('ok');
    expect(result.data).toEqual(createDefaultData());
    expect(storage.writes).toHaveLength(0);
  });

  it('loads valid saved data and reports status ok', () => {
    const saved = dataWithTheme('dark');
    saved.settings.profile.name = 'Ashraf';
    const raw = makeEnvelopeText(saved);
    const storage = createFakeStorage({ [DATA_KEY]: raw });
    const adapter = createStorageAdapter(() => storage);

    const result = adapter.load();

    expect(result.status).toBe('ok');
    expect(result.data.settings.theme).toBe('dark');
    expect(result.data.settings.profile.name).toBe('Ashraf');
    expect(storage.writes).toHaveLength(0);
  });

  it('does not treat dangling references as corrupted data', () => {
    const saved = createDefaultData();
    saved.tasks.push({
      id: 'task-1',
      title: 'Orphan task',
      description: '',
      dueDate: null,
      priority: 'low',
      status: 'pending',
      completedAt: null,
      planId: 'missing-plan',
      skillId: null,
      topicId: null,
      projectId: null,
      createdAt: '2026-12-24T10:00:00.000Z',
    });
    const storage = createFakeStorage({ [DATA_KEY]: makeEnvelopeText(saved) });
    const adapter = createStorageAdapter(() => storage);

    const result = adapter.load();

    expect(result.status).toBe('ok');
    expect(result.data.tasks).toHaveLength(1);
  });
});

describe('corrupted data', () => {
  it('backs up invalid JSON, starts with defaults and reports recovered', () => {
    const raw = '{not valid json';
    const storage = createFakeStorage({ [DATA_KEY]: raw });
    const adapter = createStorageAdapter(() => storage);

    const result = adapter.load();

    expect(result.status).toBe('recovered');
    expect(result.data).toEqual(createDefaultData());
    expect(storage.read(BACKUP_KEY)).toBe(raw);
    // The original unreadable text is not overwritten during load.
    expect(storage.read(DATA_KEY)).toBe(raw);
    expect(storage.writeCount(BACKUP_KEY)).toBe(1);
    expect(storage.writeCount(DATA_KEY)).toBe(0);

    // A later save replaces the main data but keeps the backup.
    expect(adapter.save(dataWithTheme('dark'))).toBe(true);
    expect(storage.read(BACKUP_KEY)).toBe(raw);
    expect(JSON.parse(storage.read(DATA_KEY)).schemaVersion).toBe(1);
  });

  it('treats an invalid envelope as corrupted data', () => {
    for (const raw of [
      JSON.stringify({ data: {} }),
      JSON.stringify({ schemaVersion: 0, data: {} }),
      JSON.stringify({ schemaVersion: 1, data: [] }),
      JSON.stringify([1, 2, 3]),
    ]) {
      const storage = createFakeStorage({ [DATA_KEY]: raw });
      const adapter = createStorageAdapter(() => storage);

      const result = adapter.load();

      expect(result.status).toBe('recovered');
      expect(storage.read(BACKUP_KEY)).toBe(raw);
    }
  });

  it('treats invalid inner data as corrupted after validation', () => {
    const raw = makeEnvelopeText({ plans: 'not an array' });
    const storage = createFakeStorage({ [DATA_KEY]: raw });
    const adapter = createStorageAdapter(() => storage);

    const result = adapter.load();

    expect(result.status).toBe('recovered');
    expect(result.data).toEqual(createDefaultData());
    expect(storage.read(BACKUP_KEY)).toBe(raw);
  });

  it('replaces an older backup with the most recent unreadable text', () => {
    const raw = 'newly corrupted';
    const storage = createFakeStorage({
      [DATA_KEY]: raw,
      [BACKUP_KEY]: 'older corrupted text',
    });
    const adapter = createStorageAdapter(() => storage);

    adapter.load();

    expect(storage.read(BACKUP_KEY)).toBe(raw);
  });

  it('does not overwrite the original and pauses saving when backup fails', () => {
    const raw = '{broken';
    const storage = createFakeStorage({ [DATA_KEY]: raw });
    storage.control.failKeys.add(BACKUP_KEY);
    const adapter = createStorageAdapter(() => storage);

    const result = adapter.load();

    expect(result.status).toBe('save-failed');
    expect(result.data).toEqual(createDefaultData());
    expect(storage.read(DATA_KEY)).toBe(raw);
    expect(storage.read(BACKUP_KEY)).toBeNull();

    // Even if backup writes would work later, saving stays paused for the session.
    storage.control.failKeys.delete(BACKUP_KEY);
    expect(adapter.save(dataWithTheme('dark'))).toBe(false);
    expect(storage.read(DATA_KEY)).toBe(raw);
    expect(storage.writeCount(DATA_KEY)).toBe(0);
    expect(storage.read(THEME_KEY)).toBeNull();
  });
});

describe('migrations', () => {
  it('runs migrations before validating against the current schema', () => {
    // Old-shaped data the current schema would reject.
    const oldData = { oldThemeName: 'dark' };
    const raw = makeEnvelopeText(oldData, 1);
    const storage = createFakeStorage({ [DATA_KEY]: raw });

    let migrationRan = false;
    const adapter = createStorageAdapter(() => storage, {
      currentVersion: 2,
      migrations: {
        1: (data) => {
          migrationRan = true;
          return dataWithTheme(data.oldThemeName);
        },
      },
    });

    const result = adapter.load();

    expect(migrationRan).toBe(true);
    expect(result.status).toBe('ok');
    expect(result.data.settings.theme).toBe('dark');
    expect(storage.read(BACKUP_KEY)).toBeNull();
  });

  it('treats a migration that throws as corrupted data', () => {
    const raw = makeEnvelopeText({ old: true }, 1);
    const storage = createFakeStorage({ [DATA_KEY]: raw });
    const adapter = createStorageAdapter(() => storage, {
      currentVersion: 2,
      migrations: {
        1: () => {
          throw new Error('Migration failed');
        },
      },
    });

    const result = adapter.load();

    expect(result.status).toBe('recovered');
    expect(storage.read(BACKUP_KEY)).toBe(raw);
  });
});

describe('newer-version data', () => {
  it('leaves the original untouched, makes no backup and pauses all saving', () => {
    const raw = JSON.stringify({ schemaVersion: 99, data: { future: true } });
    const storage = createFakeStorage({ [DATA_KEY]: raw, [THEME_KEY]: 'dark' });
    const adapter = createStorageAdapter(() => storage);

    const result = adapter.load();

    expect(result.status).toBe('newer-version');
    expect(result.data).toEqual(createDefaultData());
    expect(storage.read(DATA_KEY)).toBe(raw);
    expect(storage.read(BACKUP_KEY)).toBeNull();
    expect(storage.writes).toHaveLength(0);

    expect(adapter.save(dataWithTheme('light'))).toBe(false);
    expect(storage.read(DATA_KEY)).toBe(raw);
    expect(storage.read(THEME_KEY)).toBe('dark');
    expect(storage.writes).toHaveLength(0);
  });
});

describe('unavailable storage', () => {
  it('handles a throwing getStorage getter without backup and with no later writes', () => {
    const storage = createFakeStorage();
    let shouldThrow = true;
    let calls = 0;
    const adapter = createStorageAdapter(() => {
      calls += 1;
      if (shouldThrow) {
        throw new Error('Storage blocked');
      }
      return storage;
    });

    const result = adapter.load();

    expect(result.status).toBe('unavailable');
    expect(result.data).toEqual(createDefaultData());

    // Even if storage becomes obtainable later, saving stays paused for the session.
    shouldThrow = false;
    expect(adapter.save(dataWithTheme('dark'))).toBe(false);
    expect(storage.writes).toHaveLength(0);
    expect(calls).toBe(1);
  });

  it('handles a read that throws without attempting a backup and with no later writes', () => {
    const storage = createFakeStorage();
    storage.control.failGet = true;
    const adapter = createStorageAdapter(() => storage);

    const result = adapter.load();

    expect(result.status).toBe('unavailable');
    expect(storage.writes).toHaveLength(0);

    storage.control.failGet = false;
    expect(adapter.save(dataWithTheme('dark'))).toBe(false);
    expect(storage.writes).toHaveLength(0);
    expect(storage.read(DATA_KEY)).toBeNull();
    expect(storage.read(BACKUP_KEY)).toBeNull();
  });
});

describe('save failures and theme mirror', () => {
  it('returns false when a save fails and succeeds after a later save works', () => {
    const storage = createFakeStorage();
    const adapter = createStorageAdapter(() => storage);
    adapter.load();

    storage.control.failSet = true;
    expect(adapter.save(dataWithTheme('dark'))).toBe(false);
    expect(storage.writes).toHaveLength(0);
    expect(storage.read(THEME_KEY)).toBeNull();

    storage.control.failSet = false;
    expect(adapter.save(dataWithTheme('dark'))).toBe(true);
    expect(JSON.parse(storage.read(DATA_KEY)).data.settings.theme).toBe('dark');
    expect(storage.read(THEME_KEY)).toBe('dark');
  });

  it('writes the theme mirror only after a successful main save, in that order', () => {
    const storage = createFakeStorage();
    const adapter = createStorageAdapter(() => storage);
    adapter.load();

    expect(adapter.save(dataWithTheme('dark'))).toBe(true);

    expect(storage.writes.map((write) => write.key)).toEqual([DATA_KEY, THEME_KEY]);
    expect(storage.read(THEME_KEY)).toBe('dark');
  });

  it('does not update the mirror when the main save fails', () => {
    const storage = createFakeStorage();
    const adapter = createStorageAdapter(() => storage);
    adapter.load();
    expect(adapter.save(dataWithTheme('dark'))).toBe(true);

    storage.control.failSet = true;
    expect(adapter.save(dataWithTheme('light'))).toBe(false);

    // The mirror still holds the theme from the last successful save.
    expect(storage.read(THEME_KEY)).toBe('dark');
    expect(JSON.parse(storage.read(DATA_KEY)).data.settings.theme).toBe('dark');
  });

  it('rewrites the mirror on every successful save', () => {
    const storage = createFakeStorage();
    const adapter = createStorageAdapter(() => storage);
    adapter.load();

    adapter.save(dataWithTheme('dark'));
    expect(storage.read(THEME_KEY)).toBe('dark');

    adapter.save(dataWithTheme('light'));
    expect(storage.read(THEME_KEY)).toBe('light');

    adapter.save(dataWithTheme('system'));
    expect(storage.read(THEME_KEY)).toBe('system');
  });

  it('still returns true when only the mirror write fails', () => {
    const storage = createFakeStorage();
    storage.control.failKeys.add(THEME_KEY);
    const adapter = createStorageAdapter(() => storage);
    adapter.load();

    expect(adapter.save(dataWithTheme('dark'))).toBe(true);
    expect(JSON.parse(storage.read(DATA_KEY)).data.settings.theme).toBe('dark');
    expect(storage.read(THEME_KEY)).toBeNull();
  });

  it('does not write the mirror for a data save that carries no theme', () => {
    const storage = createFakeStorage();
    const adapter = createStorageAdapter(() => storage);
    adapter.load();

    const badData = dataWithTitle('No theme');
    badData.settings.theme = undefined;
    expect(adapter.save(badData)).toBe(false);
    expect(storage.read(THEME_KEY)).toBeNull();
  });
});
