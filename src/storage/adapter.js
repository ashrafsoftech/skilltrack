/* Storage adapter for SkillTrack.
   This is the only file in the app that writes to localStorage.
   It loads and saves the envelope { schemaVersion, data } under skilltrack:v1,
   and mirrors the theme preference to skilltrack:theme only after a successful
   main save. The pre-paint script in index.html only reads that mirror.

   createStorageAdapter(getStorage) takes a getter instead of a storage object:
   - the app passes () => window.localStorage
   - tests pass () => fakeStorage
   The getter is called inside try/catch because even reading window.localStorage
   can throw when browser storage is blocked. */

import { createDefaultData } from './defaults.js';
import { migrateData, migrations } from './migrations.js';
import { appDataSchema, CURRENT_SCHEMA_VERSION, envelopeSchema } from './schema.js';

export const DATA_KEY = 'skilltrack:v1';
export const BACKUP_KEY = 'skilltrack:v1:backup';
export const THEME_KEY = 'skilltrack:theme';

const THEME_VALUES = ['system', 'light', 'dark'];

export function createStorageAdapter(getStorage, options = {}) {
  // These options let tests exercise migrations before a later schema version exists.
  const currentVersion = options.currentVersion ?? CURRENT_SCHEMA_VERSION;
  const migrationMap = options.migrations ?? migrations;

  // After newer-version data, unavailable storage or a failed backup, saving is
  // paused for the whole session. Nothing in the app can lift this pause.
  let savingPaused = false;

  function pauseSaving() {
    savingPaused = true;
  }

  // Corrupted data: back up the raw text before defaults are used.
  function backupAndRecover(storage, rawText) {
    try {
      // If a backup already exists it is replaced; only the latest unreadable text is kept.
      storage.setItem(BACKUP_KEY, rawText);
    } catch {
      // Backup failed: do not overwrite the original; pause saving and run in memory.
      pauseSaving();
      return { data: createDefaultData(), status: 'save-failed' };
    }
    return { data: createDefaultData(), status: 'recovered' };
  }

  function load() {
    // Obtaining the storage object is itself inside error handling.
    let storage;
    try {
      storage = getStorage();
    } catch {
      pauseSaving();
      return { data: createDefaultData(), status: 'unavailable' };
    }

    let rawText;
    try {
      rawText = storage.getItem(DATA_KEY);
    } catch {
      pauseSaving();
      return { data: createDefaultData(), status: 'unavailable' };
    }

    // First launch: storage is readable and has no saved data.
    if (rawText === null || rawText === undefined) {
      return { data: createDefaultData(), status: 'ok' };
    }

    // 1. Parse JSON.
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return backupAndRecover(storage, rawText);
    }

    // 2. Validate only the envelope (schemaVersion and that data is an object).
    const envelope = envelopeSchema.safeParse(parsed);
    if (!envelope.success) {
      return backupAndRecover(storage, rawText);
    }

    // Newer-version data: leave the original untouched, no backup, pause all saving.
    if (envelope.data.schemaVersion > currentVersion) {
      pauseSaving();
      return { data: createDefaultData(), status: 'newer-version' };
    }

    // 3. Migrate, then 4. validate the migrated data against the current schema.
    try {
      const migrated = migrateData(
        envelope.data.data,
        envelope.data.schemaVersion,
        currentVersion,
        migrationMap
      );
      const validated = appDataSchema.safeParse(migrated);
      if (!validated.success) {
        return backupAndRecover(storage, rawText);
      }
      // 5. Return validated data.
      return { data: validated.data, status: 'ok' };
    } catch {
      // A migration that throws counts as corrupted data.
      return backupAndRecover(storage, rawText);
    }
  }

  function save(data) {
    if (savingPaused) {
      return false;
    }

    let storage;
    try {
      // Validate in development so a bad shape fails loudly while learning.
      if (import.meta.env && import.meta.env.DEV) {
        appDataSchema.parse(data);
      }
      storage = getStorage();
      const envelope = { schemaVersion: currentVersion, data };
      storage.setItem(DATA_KEY, JSON.stringify(envelope));
    } catch {
      // Save failure: keep in-memory state, warn, and retry on the next change.
      return false;
    }

    // The mirror is written only after the main data save succeeded, using the
    // theme from the data that was just saved. Every successful save rewrites it.
    try {
      const theme = data?.settings?.theme;
      if (THEME_VALUES.includes(theme)) {
        storage.setItem(THEME_KEY, theme);
      }
    } catch {
      // A mirror-only failure does not change the storage status.
      // Worst case, the next load briefly shows the previous theme.
    }

    return true;
  }

  return { load, save };
}
