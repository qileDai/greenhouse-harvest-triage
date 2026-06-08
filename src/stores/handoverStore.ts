import { writable, derived } from 'svelte/store';
import type { HandoverBatch, HandoverStatus } from '../types';
import { storageService } from '../services/storage';

function createHandoverStore() {
  const { subscribe, set, update } = writable<HandoverBatch[]>([]);

  return {
    subscribe,
    load: () => {
      const handovers = storageService.getHandovers();
      set(handovers);
    },
    add: (handover: HandoverBatch) => {
      update(handovers => {
        const newHandovers = [...handovers, handover];
        storageService.setHandovers(newHandovers);
        return newHandovers;
      });
    },
    update: (id: string, changes: Partial<HandoverBatch>) => {
      update(handovers => {
        const newHandovers = handovers.map(h =>
          h.id === id ? { ...h, ...changes, updatedAt: new Date().toISOString() } : h
        );
        storageService.setHandovers(newHandovers);
        return newHandovers;
      });
    },
    remove: (id: string) => {
      update(handovers => {
        const newHandovers = handovers.filter(h => h.id !== id);
        storageService.setHandovers(newHandovers);
        return newHandovers;
      });
    },
    batchUpdateStatus: (ids: string[], status: HandoverStatus) => {
      update(handovers => {
        const newHandovers = handovers.map(h =>
          ids.includes(h.id) ? { ...h, status, updatedAt: new Date().toISOString() } : h
        );
        storageService.setHandovers(newHandovers);
        return newHandovers;
      });
    },
    getById: (id: string): HandoverBatch | undefined => {
      let result: HandoverBatch | undefined;
      const handovers = storageService.getHandovers();
      result = handovers.find(h => h.id === id);
      return result;
    }
  };
}

export const handoverStore = createHandoverStore();

export const pendingHandovers = derived(handoverStore, $handovers =>
  $handovers.filter(h => h.status === 'pending')
);

export const handoverStats = derived(handoverStore, $handovers => ({
  total: $handovers.length,
  pending: $handovers.filter(h => h.status === 'pending').length,
  handed_over: $handovers.filter(h => h.status === 'handed_over').length,
  received: $handovers.filter(h => h.status === 'received').length
}));
