import { writable } from 'svelte/store';
import { storageService } from '../services/storage';

export function createStorageHook<T>(
  key: string,
  defaultValue: T
) {
  const { subscribe, set, update } = writable<T>(defaultValue);

  return {
    subscribe,
    load: () => {
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          set(JSON.parse(stored));
        } catch {
          set(defaultValue);
        }
      }
    },
    save: (value: T) => {
      localStorage.setItem(key, JSON.stringify(value));
      set(value);
    },
    clear: () => {
      localStorage.removeItem(key);
      set(defaultValue);
    }
  };
}

export function initializeApp() {
  if (!storageService.isInitialized()) {
    storageService.initialize();
  }
}
