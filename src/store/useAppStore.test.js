/* Unit tests for the Zustand store: initial data, theme action, saving through
   the adapter, save failure recovery and newer-version protection. */

import { describe, expect, it, vi } from 'vitest';
import { BACKUP_KEY, createStorageAdapter, DATA_KEY, THEME_KEY } from '../storage/adapter.js';
import { createDefaultData } from '../storage/defaults.js';
import {
  createFakeEventTarget,
  createFakeStorage,
  makeEnvelopeText,
} from '../test/fakeStorage.js';
import { createAppStore } from './useAppStore.js';

function makeStore(storage, options = {}) {
  const adapter = createStorageAdapter(() => storage);
  const store = createAppStore(adapter, options);
  return { store, adapter };
}

describe('initial store state', () => {
  it('uses default data and status ok on first launch', () => {
    const storage = createFakeStorage();
    const { store } = makeStore(storage);

    expect(store.getState().data).toEqual(createDefaultData());
    expect(store.getState().storageStatus).toBe('ok');
    expect(store.getState().isMobileNavOpen).toBe(false);
  });

  it('loads saved data and its theme preference', () => {
    const saved = createDefaultData();
    saved.settings.theme = 'dark';
    const storage = createFakeStorage({ [DATA_KEY]: makeEnvelopeText(saved) });
    const { store } = makeStore(storage);

    expect(store.getState().data.settings.theme).toBe('dark');
    expect(store.getState().storageStatus).toBe('ok');
  });
});

describe('theme action and persistence', () => {
  it('updates the theme, saves main data and writes the theme mirror', () => {
    const storage = createFakeStorage();
    const { store } = makeStore(storage);

    store.getState().setTheme('dark');

    expect(store.getState().data.settings.theme).toBe('dark');
    expect(store.getState().storageStatus).toBe('ok');
    expect(JSON.parse(storage.read(DATA_KEY)).data.settings.theme).toBe('dark');
    expect(storage.read(THEME_KEY)).toBe('dark');
  });

  it('ignores an invalid theme value', () => {
    const storage = createFakeStorage();
    const { store } = makeStore(storage);

    store.getState().setTheme('neon');

    expect(store.getState().data.settings.theme).toBe('system');
    expect(storage.writes).toHaveLength(0);
  });

  it('does not save transient UI state', () => {
    const save = vi.fn(() => true);
    const store = createAppStore(
      { load: () => ({ data: createDefaultData(), status: 'ok' }), save },
      { pageCloseTarget: null }
    );

    store.getState().openMobileNav();
    store.getState().closeMobileNav();
    store.getState().dismissStorageNotice();

    expect(save).not.toHaveBeenCalled();
    expect(store.getState().isMobileNavOpen).toBe(false);
    expect(store.getState().storageNoticeDismissed).toBe(true);
  });
});

describe('save failure and recovery', () => {
  it('keeps data in memory, reports save-failed, then clears it after a successful save', () => {
    const storage = createFakeStorage();
    const { store } = makeStore(storage);

    storage.control.failSet = true;
    store.getState().setTheme('dark');

    expect(store.getState().data.settings.theme).toBe('dark');
    expect(store.getState().storageStatus).toBe('save-failed');
    expect(storage.read(DATA_KEY)).toBeNull();
    expect(storage.read(THEME_KEY)).toBeNull();

    storage.control.failSet = false;
    store.getState().setTheme('light');

    expect(store.getState().storageStatus).toBe('ok');
    expect(JSON.parse(storage.read(DATA_KEY)).data.settings.theme).toBe('light');
    expect(storage.read(THEME_KEY)).toBe('light');
  });
});

describe('corrupted data through the store', () => {
  it('starts with defaults, shows recovered status and saves normally afterwards', () => {
    const raw = '{broken';
    const storage = createFakeStorage({ [DATA_KEY]: raw });
    const { store } = makeStore(storage);

    expect(store.getState().storageStatus).toBe('recovered');
    expect(storage.read(BACKUP_KEY)).toBe(raw);

    store.getState().setTheme('dark');

    expect(store.getState().storageStatus).toBe('ok');
    expect(JSON.parse(storage.read(DATA_KEY)).data.settings.theme).toBe('dark');
    expect(storage.read(BACKUP_KEY)).toBe(raw);
  });
});

describe('newer-version protection through the store', () => {
  it('keeps raw data and theme mirror byte-for-byte unchanged, including page-close save', () => {
    const rawNewer = '{"schemaVersion":99,"data":{"future":true}}';
    const storage = createFakeStorage({
      [DATA_KEY]: rawNewer,
      [THEME_KEY]: 'dark',
    });
    const pageCloseTarget = createFakeEventTarget();
    const { store } = makeStore(storage, { pageCloseTarget });

    expect(store.getState().storageStatus).toBe('newer-version');

    // The app still works in memory.
    store.getState().setTheme('light');
    expect(store.getState().data.settings.theme).toBe('light');
    expect(store.getState().storageStatus).toBe('newer-version');
    expect(storage.read(DATA_KEY)).toBe(rawNewer);
    expect(storage.read(THEME_KEY)).toBe('dark');

    // Page-close save also writes nothing.
    pageCloseTarget.dispatch('pagehide');
    expect(storage.read(DATA_KEY)).toBe(rawNewer);
    expect(storage.read(THEME_KEY)).toBe('dark');
    expect(storage.writes).toHaveLength(0);
    expect(store.getState().storageStatus).toBe('newer-version');
  });
});

describe('unavailable storage through the store', () => {
  it('reports unavailable, keeps working in memory and never writes', () => {
    const storage = createFakeStorage();
    const pageCloseTarget = createFakeEventTarget();
    const adapter = createStorageAdapter(() => {
      throw new Error('Storage blocked');
    });
    const store = createAppStore(adapter, { pageCloseTarget });

    expect(store.getState().storageStatus).toBe('unavailable');

    store.getState().setTheme('dark');
    expect(store.getState().data.settings.theme).toBe('dark');
    expect(store.getState().storageStatus).toBe('unavailable');

    pageCloseTarget.dispatch('pagehide');
    expect(store.getState().storageStatus).toBe('unavailable');
    expect(storage.writes).toHaveLength(0);
  });
});

describe('page-close save', () => {
  it('saves the current data once more when the page closes', () => {
    const data = createDefaultData();
    const save = vi.fn(() => true);
    const pageCloseTarget = createFakeEventTarget();
    const store = createAppStore(
      { load: () => ({ data, status: 'ok' }), save },
      { pageCloseTarget }
    );

    pageCloseTarget.dispatch('pagehide');

    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(store.getState().data);
  });
});
