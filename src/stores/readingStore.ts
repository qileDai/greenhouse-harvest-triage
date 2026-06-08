import { writable, derived } from 'svelte/store';
import type { EnvironmentReading, ReadingStatus } from '../types';
import { storageService } from '../services/storage';
import { rulesService } from '../services/rules';

function createReadingStore() {
  const { subscribe, set, update } = writable<EnvironmentReading[]>([]);

  return {
    subscribe,
    load: () => {
      const readings = storageService.getReadings();
      set(readings);
    },
    add: (reading: EnvironmentReading) => {
      update(readings => {
        const newReadings = [...readings, reading];
        storageService.setReadings(newReadings);

        const anomaly = rulesService.generateAnomalyFromReading(reading);
        if (anomaly) {
          const anomalies = storageService.getAnomalies();
          storageService.setAnomalies([...anomalies, anomaly]);
        }

        return newReadings;
      });
    },
    update: (id: string, changes: Partial<EnvironmentReading>) => {
      update(readings => {
        const newReadings = readings.map(r =>
          r.id === id ? { ...r, ...changes, updatedAt: new Date().toISOString() } : r
        );
        storageService.setReadings(newReadings);
        return newReadings;
      });
    },
    remove: (id: string) => {
      update(readings => {
        const newReadings = readings.filter(r => r.id !== id);
        storageService.setReadings(newReadings);
        return newReadings;
      });
    },
    batchUpdateStatus: (ids: string[], status: ReadingStatus) => {
      update(readings => {
        const newReadings = readings.map(r =>
          ids.includes(r.id) ? { ...r, status, updatedAt: new Date().toISOString() } : r
        );
        storageService.setReadings(newReadings);
        return newReadings;
      });
    },
    reorder: (readings: EnvironmentReading[]) => {
      update(() => {
        storageService.setReadings(readings);
        return readings;
      });
    },
    getById: (id: string): EnvironmentReading | undefined => {
      let result: EnvironmentReading | undefined;
      const readings = storageService.getReadings();
      result = readings.find(r => r.id === id);
      return result;
    }
  };
}

export const readingStore = createReadingStore();

export const criticalReadings = derived(readingStore, $readings =>
  $readings.filter(r => r.status === 'critical')
);

export const readingStats = derived(readingStore, $readings => ({
  total: $readings.length,
  normal: $readings.filter(r => r.status === 'normal').length,
  warning: $readings.filter(r => r.status === 'warning').length,
  critical: $readings.filter(r => r.status === 'critical').length,
  resolved: $readings.filter(r => r.status === 'resolved').length
}));
