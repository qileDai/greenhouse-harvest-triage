import { writable, derived } from 'svelte/store';
import type { HarvestTask, TaskStatus } from '../types';
import { storageService } from '../services/storage';
import { rulesService } from '../services/rules';

function createHarvestStore() {
  const { subscribe, set, update } = writable<HarvestTask[]>([]);

  return {
    subscribe,
    load: () => {
      const tasks = storageService.getTasks();
      set(tasks);
    },
    add: (task: HarvestTask) => {
      update(tasks => {
        const newTasks = [...tasks, task];
        storageService.setTasks(newTasks);
        return newTasks;
      });
    },
    update: (id: string, changes: Partial<HarvestTask>) => {
      update(tasks => {
        const newTasks = tasks.map(t =>
          t.id === id ? { ...t, ...changes, updatedAt: new Date().toISOString() } : t
        );
        storageService.setTasks(newTasks);
        return newTasks;
      });
    },
    remove: (id: string) => {
      update(tasks => {
        const newTasks = tasks.filter(t => t.id !== id);
        storageService.setTasks(newTasks);
        return newTasks;
      });
    },
    batchUpdateStatus: (ids: string[], status: TaskStatus) => {
      update(tasks => {
        const newTasks = tasks.map(t =>
          ids.includes(t.id) ? { ...t, status, updatedAt: new Date().toISOString() } : t
        );
        storageService.setTasks(newTasks);
        return newTasks;
      });
    },
    canClose: (id: string): { allowed: boolean; reason?: string } => {
      const tasks = storageService.getTasks();
      const task = tasks.find(t => t.id === id);
      if (!task) return { allowed: false, reason: 'Task not found' };
      return rulesService.canCloseTask(task);
    },
    getById: (id: string): HarvestTask | undefined => {
      let result: HarvestTask | undefined;
      const tasks = storageService.getTasks();
      result = tasks.find(t => t.id === id);
      return result;
    }
  };
}

export const harvestStore = createHarvestStore();

export const pendingTasks = derived(harvestStore, $tasks =>
  $tasks.filter(t => t.status === 'pending')
);

export const harvestStats = derived(harvestStore, $tasks => ({
  total: $tasks.length,
  pending: $tasks.filter(t => t.status === 'pending').length,
  in_progress: $tasks.filter(t => t.status === 'in_progress').length,
  completed: $tasks.filter(t => t.status === 'completed').length,
  delayed: $tasks.filter(t => t.status === 'delayed').length
}));
