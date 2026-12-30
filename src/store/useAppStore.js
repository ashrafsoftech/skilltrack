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
import {
  createPlan as createPlanAction,
  createPlanFromRoadmap as createPlanFromRoadmapAction,
  deletePlan as deletePlanAction,
  updatePlan as updatePlanAction,
} from './actions/plans.js';
import {
  createSkill as createSkillAction,
  deleteSkill as deleteSkillAction,
  toggleSkillComplete as toggleSkillCompleteAction,
  updateSkill as updateSkillAction,
} from './actions/skills.js';
import {
  createTopic as createTopicAction,
  deleteTopic as deleteTopicAction,
  toggleTopicComplete as toggleTopicCompleteAction,
  updateTopic as updateTopicAction,
} from './actions/topics.js';
import {
  createTask as createTaskAction,
  deleteTask as deleteTaskAction,
  toggleTaskComplete as toggleTaskCompleteAction,
  updateTask as updateTaskAction,
} from './actions/tasks.js';
import {
  createResource as createResourceAction,
  deleteResource as deleteResourceAction,
  toggleResourceComplete as toggleResourceCompleteAction,
  updateResource as updateResourceAction,
} from './actions/resources.js';
import {
  createProject as createProjectAction,
  deleteProject as deleteProjectAction,
  updateProject as updateProjectAction,
} from './actions/projects.js';
import { updateWeeklyGoal as updateWeeklyGoalAction } from './actions/settings.js';

export const AppStoreContext = createContext(null);

export function createAppStore(adapter, options = {}) {
  const loaded = adapter.load(); // { data, status }

  const store = createStore((set, get) => ({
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

    // Phase 1 actions. Each one runs a pure function from store/actions/ and
    // stores the new data object; the subscription below persists it.
    createPlan: (input) => {
      const now = new Date().toISOString();
      const nextData = createPlanAction(get().data, input, now);
      set({ data: nextData });
      return nextData.plans[nextData.plans.length - 1];
    },
    updatePlan: (planId, changes) => {
      const nextData = updatePlanAction(get().data, planId, changes, new Date().toISOString());
      set({ data: nextData });
    },
    deletePlan: (planId) => {
      const nextData = deletePlanAction(get().data, planId);
      set({ data: nextData });
    },
    createPlanFromRoadmap: (roadmap) => {
      const now = new Date().toISOString();
      const nextData = createPlanFromRoadmapAction(get().data, roadmap, now);
      set({ data: nextData });
      return nextData.plans[nextData.plans.length - 1];
    },
    createSkill: (planId, input) => {
      const nextData = createSkillAction(get().data, planId, input);
      set({ data: nextData });
      return nextData.skills[nextData.skills.length - 1];
    },
    updateSkill: (skillId, changes) => {
      const nextData = updateSkillAction(get().data, skillId, changes);
      set({ data: nextData });
    },
    deleteSkill: (skillId) => {
      const nextData = deleteSkillAction(get().data, skillId);
      set({ data: nextData });
    },
    toggleSkillComplete: (skillId) => {
      const nextData = toggleSkillCompleteAction(get().data, skillId, new Date().toISOString());
      set({ data: nextData });
    },
    createTopic: (skillId, input) => {
      const now = new Date().toISOString();
      const nextData = createTopicAction(get().data, skillId, input, now);
      set({ data: nextData });
      return nextData.topics[nextData.topics.length - 1];
    },
    updateTopic: (topicId, changes) => {
      const nextData = updateTopicAction(get().data, topicId, changes);
      set({ data: nextData });
    },
    deleteTopic: (topicId) => {
      const nextData = deleteTopicAction(get().data, topicId, new Date().toISOString());
      set({ data: nextData });
    },
    toggleTopicComplete: (topicId) => {
      const nextData = toggleTopicCompleteAction(get().data, topicId, new Date().toISOString());
      set({ data: nextData });
    },

    // Phase 2 actions.
    createTask: (input) => {
      const now = new Date().toISOString();
      const nextData = createTaskAction(get().data, input, now);
      set({ data: nextData });
      return nextData.tasks[nextData.tasks.length - 1];
    },
    updateTask: (taskId, changes) => {
      const nextData = updateTaskAction(get().data, taskId, changes);
      set({ data: nextData });
    },
    deleteTask: (taskId) => {
      const nextData = deleteTaskAction(get().data, taskId);
      set({ data: nextData });
    },
    toggleTaskComplete: (taskId) => {
      const nextData = toggleTaskCompleteAction(get().data, taskId, new Date().toISOString());
      set({ data: nextData });
    },
    createResource: (input) => {
      const now = new Date().toISOString();
      const nextData = createResourceAction(get().data, input, now);
      set({ data: nextData });
      return nextData.resources[nextData.resources.length - 1];
    },
    updateResource: (resourceId, changes) => {
      const nextData = updateResourceAction(get().data, resourceId, changes);
      set({ data: nextData });
    },
    deleteResource: (resourceId) => {
      const nextData = deleteResourceAction(get().data, resourceId);
      set({ data: nextData });
    },
    toggleResourceComplete: (resourceId) => {
      const nextData = toggleResourceCompleteAction(
        get().data,
        resourceId,
        new Date().toISOString()
      );
      set({ data: nextData });
    },

    // Phase 3 actions.
    createProject: (input) => {
      const now = new Date().toISOString();
      const nextData = createProjectAction(get().data, input, now);
      set({ data: nextData });
      return nextData.projects[nextData.projects.length - 1];
    },
    updateProject: (projectId, changes) => {
      const nextData = updateProjectAction(
        get().data,
        projectId,
        changes,
        new Date().toISOString()
      );
      set({ data: nextData });
    },
    deleteProject: (projectId) => {
      const nextData = deleteProjectAction(get().data, projectId);
      set({ data: nextData });
    },

    // Phase 4 action: weekly learning goal target.
    setWeeklyGoal: (target) => {
      const nextData = updateWeeklyGoalAction(get().data, target);
      set({ data: nextData });
    },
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
