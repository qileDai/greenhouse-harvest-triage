import { writable, derived } from 'svelte/store';
import type { CropBatch, BatchStatus } from '../types';
import { storageService } from '../services/storage';

function createBatchStore() {
  const { subscribe, set, update } = writable<CropBatch[]>([]);

  return {
    subscribe,
    load: () => {
      const batches = storageService.getBatches();
      set(batches);
    },
    add: (batch: CropBatch) => {
      update(batches => {
        const newBatches = [...batches, batch];
        storageService.setBatches(newBatches);
        return newBatches;
      });
    },
    update: (id: string, changes: Partial<CropBatch>) => {
      update(batches => {
        const newBatches = batches.map(b =>
          b.id === id ? { ...b, ...changes, updatedAt: new Date().toISOString() } : b
        );
        storageService.setBatches(newBatches);
        return newBatches;
      });
    },
    remove: (id: string) => {
      update(batches => {
        const newBatches = batches.filter(b => b.id !== id);
        storageService.setBatches(newBatches);
        return newBatches;
      });
    },
    batchUpdateStatus: (ids: string[], status: BatchStatus) => {
      update(batches => {
        const newBatches = batches.map(b =>
          ids.includes(b.id) ? { ...b, status, updatedAt: new Date().toISOString() } : b
        );
        storageService.setBatches(newBatches);
        return newBatches;
      });
    },
    getById: (id: string): CropBatch | undefined => {
      let result: CropBatch | undefined;
      const batches = storageService.getBatches();
      result = batches.find(b => b.id === id);
      return result;
    }
  };
}

export const batchStore = createBatchStore();

export const readyBatches = derived(batchStore, $batches =>
  $batches.filter(b => b.status === 'ready')
);

export const batchStats = derived(batchStore, $batches => ({
  total: $batches.length,
  growing: $batches.filter(b => b.status === 'growing').length,
  ready: $batches.filter(b => b.status === 'ready').length,
  harvested: $batches.filter(b => b.status === 'harvested').length,
  cancelled: $batches.filter(b => b.status === 'cancelled').length
}));
