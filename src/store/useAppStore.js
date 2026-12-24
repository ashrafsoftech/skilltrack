/* The SkillTrack Zustand store.
   createAppStore(adapter) builds the store around a storage adapter so tests can
   supply a fake one. The store holds persisted application data (data) and a
   small amount of UI state (storageStatus, storageNoticeDismissed, isMobileNavOpen).
   Only data is persisted.

   Saving uses an explicit subscription plus adapter.save() instead of Zustand's
   persist middleware, so validation, backup and migration stay visible in
   storage/adapter.js. */

import { createContext, useContext } from 'react';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

export const AppStoreContext = createContext(null);

export function createAppStore(adapter, options = {}) {
  const loaded = adapter.load(); // { data, status }

  const store = createStore((set) => ({
    // Persisted application data, starting from adapter.load().
    data: loaded.data,
    // Storage situation reported by the adapter:
    // ok | recovered | save-failed | newer-version | unavailable
    storageStatus: loaded.status,

    // UI state below is never saved.
    storageNoticeDismissed: false,
    isMobileNavOpen: false,

    setTheme: (theme) => {
      if (theme !== 'system' && theme !== 'light' && theme !== 'dark') {
        return;
      }
      set((state) => ({
        data: {
          ...state.data,
          settings: { ...state.data.settings, theme },
        },
      }));
    },
    dismissStorageNotice: () => set({ storageNoticeDismissed: true }),
    openMobileNav: () => set({ isMobileNavOpen: true }),
    closeMobileNav: () => set({ isMobileNavOpen: false }),
  }));

  function persist(data) {
    const saved = adapter.save(data);
    const currentStatus = store.getState().storageStatus;

    if (saved) {
      // A later successful save clears the save-failed warning.
      if (currentStatus !== 'ok') {
        store.setState({ storageStatus: 'ok' });
      }
      return;
    }

    // Paused sessions (newer-version data or unavailable storage) keep their own
    // status and warning. They must never be relabelled as save-failed.
    if (currentStatus === 'newer-version' || currentStatus === 'unavailable') {
      return;
    }
    if (currentStatus !== 'save-failed') {
      store.setState({ storageStatus: 'save-failed' });
    }
  }

  // Save whenever the persisted data part of the store changes.
  store.subscribe((state, previousState) => {
    if (state.data === previousState.data) {
      return;
    }
    persist(state.data);
  });

  // Save once more when the page is closing. Tests can inject a fake event target.
  const pageCloseTarget =
    options.pageCloseTarget ?? (typeof window !== 'undefined' ? window : null);
  if (pageCloseTarget && typeof pageCloseTarget.addEventListener === 'function') {
    pageCloseTarget.addEventListener('pagehide', () => {
      persist(store.getState().data);
    });
  }

  return store;
}

// React hook for components: useAppStore((state) => state.data).
export function useAppStore(selector) {
  const store = useContext(AppStoreContext);
  if (!store) {
    throw new Error('useAppStore must be used inside AppStoreContext.Provider.');
  }
  return useStore(store, selector);
}
