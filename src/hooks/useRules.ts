import { rulesService } from '../services/rules';
import { storageService } from '../services/storage';
import type { EnvironmentReading, AnomalyRecord, HarvestTask, RuleConfig, Statistics } from '../types';

export function useRules() {
  const getRuleConfig = (): RuleConfig => {
    return rulesService.getRuleConfig();
  };

  const updateRuleConfig = (config: Partial<RuleConfig>): void => {
    rulesService.updateRuleConfig(config);
  };

  const checkReadingExceed = (reading: EnvironmentReading): boolean => {
    return rulesService.checkCriticalAnomaly(reading);
  };

  const canCloseAnomaly = (anomaly: AnomalyRecord): { allowed: boolean; reason?: string } => {
    return rulesService.canCloseAnomaly(anomaly);
  };

  const canCloseTask = (task: HarvestTask): { allowed: boolean; reason?: string } => {
    return rulesService.canCloseTask(task);
  };

  const checkResourceConflict = (
    reading: EnvironmentReading,
    scheduledTime: string
  ): { hasConflict: boolean; alternatives?: string[] } => {
    return rulesService.checkResourceConflict(reading, scheduledTime);
  };

  const calculateStatistics = (): Statistics => {
    return rulesService.getStatistics();
  };

  const simulateThresholdChange = (
    newConfig: Partial<RuleConfig>
  ): { harvestOnTimeRate: number; environmentStabilityScore: number } => {
    const originalConfig = rulesService.getRuleConfig();
    rulesService.updateRuleConfig(newConfig);

    const result = {
      harvestOnTimeRate: rulesService.calculateHarvestOnTimeRate(),
      environmentStabilityScore: rulesService.calculateEnvironmentStability().score
    };

    rulesService.updateRuleConfig(originalConfig);

    return result;
  };

  return {
    getRuleConfig,
    updateRuleConfig,
    checkReadingExceed,
    canCloseAnomaly,
    canCloseTask,
    checkResourceConflict,
    calculateStatistics,
    simulateThresholdChange
  };
}
