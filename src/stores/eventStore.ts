import { writable, derived } from 'svelte/store';
import type { AnomalyEvent, EventStatus, EventType } from '../types';
import { storageService } from '../services/storage';

function createEventStore() {
  const { subscribe, set, update } = writable<AnomalyEvent[]>([]);

  return {
    subscribe,
    load: () => {
      const events = storageService.getEvents();
      set(events);
    },
    add: (event: AnomalyEvent) => {
      update(events => {
        const newEvents = [...events, event];
        storageService.setEvents(newEvents);
        return newEvents;
      });
    },
    update: (id: string, changes: Partial<AnomalyEvent>) => {
      update(events => {
        const newEvents = events.map(e =>
          e.id === id ? { ...e, ...changes, updatedAt: new Date().toISOString() } : e
        );
        storageService.setEvents(newEvents);
        return newEvents;
      });
    },
    remove: (id: string) => {
      update(events => {
        const newEvents = events.filter(e => e.id !== id);
        storageService.setEvents(newEvents);
        return newEvents;
      });
    },
    batchUpdateStatus: (ids: string[], status: EventStatus) => {
      update(events => {
        const newEvents = events.map(e =>
          ids.includes(e.id) ? { ...e, status, updatedAt: new Date().toISOString() } : e
        );
        storageService.setEvents(newEvents);
        return newEvents;
      });
    },
    getById: (id: string): AnomalyEvent | undefined => {
      let result: AnomalyEvent | undefined;
      const events = storageService.getEvents();
      result = events.find(e => e.id === id);
      return result;
    }
  };
}

export const eventStore = createEventStore();

export const triggeredEvents = derived(eventStore, $events =>
  $events.filter(e => e.status === 'triggered')
);

export const eventStats = derived(eventStore, $events => ({
  total: $events.length,
  triggered: $events.filter(e => e.status === 'triggered').length,
  acknowledged: $events.filter(e => e.status === 'acknowledged').length,
  resolved: $events.filter(e => e.status === 'resolved').length
}));

export const eventsByType = derived(eventStore, $events => ({
  temp_exceed: $events.filter(e => e.eventType === 'temp_exceed'),
  humidity_exceed: $events.filter(e => e.eventType === 'humidity_exceed'),
  harvest_delay: $events.filter(e => e.eventType === 'harvest_delay'),
  grade_mix: $events.filter(e => e.eventType === 'grade_mix')
}));
