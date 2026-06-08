import { writable, derived } from 'svelte/store';
import type { ProcessingRecord, ProcessingStatus } from '../types';
import { storageService } from '../services/storage';

function createProcessingStore() {
  const { subscribe, set, update } = writable<ProcessingRecord[]>([]);

  return {
    subscribe,
    load: () => {
      const processings = storageService.getProcessings();
      set(processings);
    },
    add: (processing: ProcessingRecord) => {
      update(processings => {
        const newProcessings = [...processings, processing];
        storageService.setProcessings(newProcessings);
        return newProcessings;
      });
    },
    update: (id: string, changes: Partial<ProcessingRecord>) => {
      update(processings => {
        const newProcessings = processings.map(p =>
          p.id === id ? { ...p, ...changes, updatedAt: new Date().toISOString() } : p
        );
        storageService.setProcessings(newProcessings);
        return newProcessings;
      });
    },
    remove: (id: string) => {
      update(processings => {
        const newProcessings = processings.filter(p => p.id !== id);
        storageService.setProcessings(newProcessings);
        return newProcessings;
      });
    },
    batchUpdateStatus: (ids: string[], status: ProcessingStatus) => {
      update(processings => {
        const newProcessings = processings.map(p =>
          ids.includes(p.id) ? { ...p, status, updatedAt: new Date().toISOString() } : p
        );
        storageService.setProcessings(newProcessings);
        return newProcessings;
      });
    },
    getById: (id: string): ProcessingRecord | undefined => {
      let result: ProcessingRecord | undefined;
      const processings = storageService.getProcessings();
      result = processings.find(p => p.id === id);
      return result;
    }
  };
}

export const processingStore = createProcessingStore();

export const activeProcessings = derived(processingStore, $processings =>
  $processings.filter(p => p.status === 'processing')
);

export const processingStats = derived(processingStore, $processings => ({
  total: $processings.length,
  created: $processings.filter(p => p.status === 'created').length,
  processing: $processings.filter(p => p.status === 'processing').length,
  completed: $processings.filter(p => p.status === 'completed').length
}));
