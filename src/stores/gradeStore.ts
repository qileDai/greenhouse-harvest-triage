import { writable, derived } from 'svelte/store';
import type { SortingGrade, Grade, GradeStatus } from '../types';
import { storageService } from '../services/storage';

function createGradeStore() {
  const { subscribe, set, update } = writable<SortingGrade[]>([]);

  return {
    subscribe,
    load: () => {
      const grades = storageService.getGrades();
      set(grades);
    },
    add: (grade: SortingGrade) => {
      update(grades => {
        const newGrades = [...grades, grade];
        storageService.setGrades(newGrades);
        return newGrades;
      });
    },
    update: (id: string, changes: Partial<SortingGrade>) => {
      update(grades => {
        const newGrades = grades.map(g =>
          g.id === id ? { ...g, ...changes, updatedAt: new Date().toISOString() } : g
        );
        storageService.setGrades(newGrades);
        return newGrades;
      });
    },
    remove: (id: string) => {
      update(grades => {
        const newGrades = grades.filter(g => g.id !== id);
        storageService.setGrades(newGrades);
        return newGrades;
      });
    },
    batchUpdateStatus: (ids: string[], status: GradeStatus) => {
      update(grades => {
        const newGrades = grades.map(g =>
          ids.includes(g.id) ? { ...g, status, updatedAt: new Date().toISOString() } : g
        );
        storageService.setGrades(newGrades);
        return newGrades;
      });
    },
    getById: (id: string): SortingGrade | undefined => {
      let result: SortingGrade | undefined;
      const grades = storageService.getGrades();
      result = grades.find(g => g.id === id);
      return result;
    }
  };
}

export const gradeStore = createGradeStore();

export const gradeAStats = derived(gradeStore, $grades => {
  const gradeA = $grades.filter(g => g.grade === 'A');
  const total = $grades.length;
  return {
    count: gradeA.length,
    ratio: total > 0 ? Math.round((gradeA.length / total) * 100 * 10) / 10 : 0,
    total
  };
});

export const gradeStats = derived(gradeStore, $grades => ({
  total: $grades.length,
  pending: $grades.filter(g => g.status === 'pending').length,
  graded: $grades.filter(g => g.status === 'graded').length,
  shipped: $grades.filter(g => g.status === 'shipped').length,
  gradeA: $grades.filter(g => g.grade === 'A').length,
  gradeB: $grades.filter(g => g.grade === 'B').length,
  gradeC: $grades.filter(g => g.grade === 'C').length,
  reject: $grades.filter(g => g.grade === 'reject').length
}));
