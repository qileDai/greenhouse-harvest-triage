import { rulesService } from '../services/rules';
import type { Statistics } from '../types';

export function useStatistics() {
  const getStatistics = (): Statistics => {
    return rulesService.getStatistics();
  };

  const getGradeARatio = (): number => {
    return rulesService.calculateGradeARatio();
  };

  const getHarvestOnTimeRate = (): number => {
    return rulesService.calculateHarvestOnTimeRate();
  };

  const getEnvironmentStability = (): {
    score: number;
    breakdown: { normal: number; abnormal: number; timeout: number; manual: number };
  } => {
    return rulesService.calculateEnvironmentStability();
  };

  const getAnomalyClosureRate = (): number => {
    const anomalies = storageService.getAnomalies();
    if (anomalies.length === 0) return 100;

    const closed = anomalies.filter(a => a.status === 'closed' || a.status === 'resolved').length;
    return Math.round((closed / anomalies.length) * 100 * 10) / 10;
  };

  return {
    getStatistics,
    getGradeARatio,
    getHarvestOnTimeRate,
    getEnvironmentStability,
    getAnomalyClosureRate
  };
}

import { storageService } from '../services/storage';
