import { writable, derived } from 'svelte/store';
import type { AnomalyRecord, AnomalyStatus, Severity, AnomalyType } from '../types';
import { storageService } from '../services/storage';
import { rulesService } from '../services/rules';

function createAnomalyStore() {
  const { subscribe, set, update } = writable<AnomalyRecord[]>([]);

  return {
    subscribe,
    load: () => {
      const anomalies = storageService.getAnomalies();
      set(anomalies);
    },
    add: (anomaly: AnomalyRecord) => {
      update(anomalies => {
        const newAnomalies = [...anomalies, anomaly];
        storageService.setAnomalies(newAnomalies);
        return newAnomalies;
      });
    },
    update: (id: string, changes: Partial<AnomalyRecord>) => {
      update(anomalies => {
        const newAnomalies = anomalies.map(a =>
          a.id === id ? { ...a, ...changes, updatedAt: new Date().toISOString() } : a
        );
        storageService.setAnomalies(newAnomalies);
        return newAnomalies;
      });
    },
    remove: (id: string) => {
      update(anomalies => {
        const newAnomalies = anomalies.filter(a => a.id !== id);
        storageService.setAnomalies(newAnomalies);
        return newAnomalies;
      });
    },
    batchUpdateStatus: (ids: string[], status: AnomalyStatus) => {
      update(anomalies => {
        const newAnomalies = anomalies.map(a =>
          ids.includes(a.id) ? { ...a, status, updatedAt: new Date().toISOString() } : a
        );
        storageService.setAnomalies(newAnomalies);
        return newAnomalies;
      });
    },
    canClose: (id: string): { allowed: boolean; reason?: string } => {
      const anomalies = storageService.getAnomalies();
      const anomaly = anomalies.find(a => a.id === id);
      if (!anomaly) return { allowed: false, reason: 'Anomaly not found' };
      return rulesService.canCloseAnomaly(anomaly);
    },
    getById: (id: string): AnomalyRecord | undefined => {
      let result: AnomalyRecord | undefined;
      const anomalies = storageService.getAnomalies();
      result = anomalies.find(a => a.id === id);
      return result;
    }
  };
}

export const anomalyStore = createAnomalyStore();

export const openAnomalies = derived(anomalyStore, $anomalies =>
  $anomalies.filter(a => a.status === 'open' || a.status === 'investigating')
);

export const anomalyStats = derived(anomalyStore, $anomalies => ({
  total: $anomalies.length,
  open: $anomalies.filter(a => a.status === 'open').length,
  investigating: $anomalies.filter(a => a.status === 'investigating').length,
  resolved: $anomalies.filter(a => a.status === 'resolved').length,
  closed: $anomalies.filter(a => a.status === 'closed').length,
  critical: $anomalies.filter(a => a.severity === 'critical').length,
  high: $anomalies.filter(a => a.severity === 'high').length
}));

export const anomaliesBySeverity = derived(anomalyStore, $anomalies => ({
  critical: $anomalies.filter(a => a.severity === 'critical'),
  high: $anomalies.filter(a => a.severity === 'high'),
  medium: $anomalies.filter(a => a.severity === 'medium'),
  low: $anomalies.filter(a => a.severity === 'low')
}));

export const anomaliesByType = derived(anomalyStore, $anomalies => ({
  temperature: $anomalies.filter(a => a.type === 'temperature'),
  humidity: $anomalies.filter(a => a.type === 'humidity'),
  delay: $anomalies.filter(a => a.type === 'delay'),
  mixing: $anomalies.filter(a => a.type === 'mixing')
}));
