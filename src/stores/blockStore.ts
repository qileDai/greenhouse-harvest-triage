import { writable, derived } from 'svelte/store';
import type { GreenhouseBlock, BlockStatus } from '../types';
import { storageService } from '../services/storage';

function createBlockStore() {
  const { subscribe, set, update } = writable<GreenhouseBlock[]>([]);

  return {
    subscribe,
    load: () => {
      const blocks = storageService.getBlocks();
      set(blocks);
    },
    add: (block: GreenhouseBlock) => {
      update(blocks => {
        const newBlocks = [...blocks, block];
        storageService.setBlocks(newBlocks);
        return newBlocks;
      });
    },
    update: (id: string, changes: Partial<GreenhouseBlock>) => {
      update(blocks => {
        const newBlocks = blocks.map(b =>
          b.id === id ? { ...b, ...changes, updatedAt: new Date().toISOString() } : b
        );
        storageService.setBlocks(newBlocks);
        return newBlocks;
      });
    },
    remove: (id: string) => {
      update(blocks => {
        const newBlocks = blocks.filter(b => b.id !== id);
        storageService.setBlocks(newBlocks);
        return newBlocks;
      });
    },
    batchUpdateStatus: (ids: string[], status: BlockStatus) => {
      update(blocks => {
        const newBlocks = blocks.map(b =>
          ids.includes(b.id) ? { ...b, status, updatedAt: new Date().toISOString() } : b
        );
        storageService.setBlocks(newBlocks);
        return newBlocks;
      });
    },
    getById: (id: string): GreenhouseBlock | undefined => {
      let result: GreenhouseBlock | undefined;
      const blocks = storageService.getBlocks();
      result = blocks.find(b => b.id === id);
      return result;
    }
  };
}

export const blockStore = createBlockStore();

export const activeBlocks = derived(blockStore, $blocks =>
  $blocks.filter(b => b.status === 'active')
);

export const blockStats = derived(blockStore, $blocks => ({
  total: $blocks.length,
  active: $blocks.filter(b => b.status === 'active').length,
  inactive: $blocks.filter(b => b.status === 'inactive').length,
  maintenance: $blocks.filter(b => b.status === 'maintenance').length
}));
