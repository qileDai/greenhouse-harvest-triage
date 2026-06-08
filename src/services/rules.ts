import type {
  GreenhouseBlock,
  CropBatch,
  EnvironmentReading,
  HarvestTask,
  SortingGrade,
  AnomalyRecord,
  HandoverBatch,
  ProcessingRecord,
  AnomalyEvent,
  Statistics,
  RuleConfig,
  AnomalyStatus,
  TaskStatus,
  ReadingStatus
} from '../types';
import { storageService } from './storage';

export class RulesService {
  private static instance: RulesService;

  private constructor() {}

  static getInstance(): RulesService {
    if (!RulesService.instance) {
      RulesService.instance = new RulesService();
    }
    return RulesService.instance;
  }

  getRuleConfig(): RuleConfig {
    return storageService.getRuleConfig();
  }

  updateRuleConfig(config: Partial<RuleConfig>): void {
    const current = storageService.getRuleConfig();
    storageService.setRuleConfig({ ...current, ...config });
  }

  checkTemperatureExceed(reading: EnvironmentReading): boolean {
    const config = this.getRuleConfig();
    return reading.temperature > config.temperatureThreshold;
  }

  checkHumidityExceed(reading: EnvironmentReading): boolean {
    const config = this.getRuleConfig();
    return reading.humidity > config.humidityThreshold;
  }

  checkCriticalAnomaly(reading: EnvironmentReading): boolean {
    return this.checkTemperatureExceed(reading) || this.checkHumidityExceed(reading);
  }

  canCloseAnomaly(anomaly: AnomalyRecord): { allowed: boolean; reason?: string } {
    if (anomaly.severity === 'critical' && anomaly.status === 'open') {
      const events = storageService.getEvents().filter(
        e => e.anomalyRecordId === anomaly.id && e.status !== 'resolved'
      );
      if (events.length > 0) {
        return { allowed: false, reason: '高优先级异常存在未解决的事件，必须先处理所有关联事件才能关闭' };
      }
    }
    return { allowed: true };
  }

  canCloseTask(task: HarvestTask): { allowed: boolean; reason?: string } {
    const anomalies = storageService.getAnomalies().filter(
      a => a.status === 'open' || a.status === 'investigating'
    );

    if (anomalies.length > 0) {
      const delayedAnomalies = anomalies.filter(a => a.type === 'delay');
      if (delayedAnomalies.length > 0) {
        return {
          allowed: false,
          reason: '存在未关闭的采收延迟异常，必须先生成复核任务'
        };
      }
    }

    return { allowed: true };
  }

  checkResourceConflict(reading: EnvironmentReading, scheduledTime: string): {
    hasConflict: boolean;
    alternatives?: string[];
  } {
    const tasks = storageService.getTasks();
    const readings = storageService.getReadings();

    const timeWindow = 60 * 60 * 1000;
    const readingTime = new Date(scheduledTime).getTime();

    const conflictingTasks = tasks.filter(task => {
      if (!task.scheduledTime) return false;
      const taskTime = new Date(task.scheduledTime).getTime();
      return Math.abs(taskTime - readingTime) < timeWindow;
    });

    const conflictingReadings = readings.filter(r => {
      if (r.id === reading.id || !r.createdAt) return false;
      const readingTime2 = new Date(r.createdAt).getTime();
      return Math.abs(readingTime2 - readingTime) < timeWindow;
    });

    if (conflictingTasks.length > 0 || conflictingReadings.length > 0) {
      const alternatives: string[] = [];
      const earlierSlot = new Date(readingTime - timeWindow).toISOString();
      const laterSlot = new Date(readingTime + timeWindow).toISOString();
      alternatives.push(earlierSlot, laterSlot);

      return {
        hasConflict: true,
        alternatives
      };
    }

    return { hasConflict: false };
  }

  calculateHarvestOnTimeRate(): number {
    const config = this.getRuleConfig();
    const tasks = storageService.getTasks();
    const blocks = storageService.getBlocks();
    const batches = storageService.getBatches();
    const anomalies = storageService.getAnomalies();

    if (tasks.length === 0) return 100;

    let score = 0;
    const totalWeight = config.weights.blockStatus +
                        config.weights.batchIntegrity +
                        config.weights.readingTimeliness +
                        config.weights.anomalyCount;

    const activeBlocks = blocks.filter(b => b.status === 'active').length;
    score += (activeBlocks / Math.max(blocks.length, 1)) * config.weights.blockStatus;

    const completeBatches = batches.filter(b => b.status !== 'cancelled').length;
    score += (completeBatches / Math.max(batches.length, 1)) * config.weights.batchIntegrity;

    const onTimeTasks = tasks.filter(t => t.status !== 'delayed').length;
    score += (onTimeTasks / Math.max(tasks.length, 1)) * config.weights.readingTimeliness;

    const resolvedAnomalies = anomalies.filter(a => a.status === 'resolved' || a.status === 'closed').length;
    score += (resolvedAnomalies / Math.max(anomalies.length, 1)) * config.weights.anomalyCount;

    return Math.round((score / totalWeight) * 100 * 10) / 10;
  }

  calculateEnvironmentStability(): {
    score: number;
    breakdown: { normal: number; abnormal: number; timeout: number; manual: number };
  } {
    const config = this.getRuleConfig();
    const readings = storageService.getReadings();
    const anomalies = storageService.getAnomalies();
    const events = storageService.getEvents();

    if (readings.length === 0) {
      return {
        score: 100,
        breakdown: { normal: 100, abnormal: 0, timeout: 0, manual: 0 }
      };
    }

    const normalReadings = readings.filter(r => r.status === 'normal' || r.status === 'resolved').length;
    const abnormalReadings = readings.filter(r => r.status === 'warning' || r.status === 'critical').length;
    const timeoutAnomalies = anomalies.filter(a => a.status === 'open' && this.isOverdue(a)).length;
    const manualAdjustments = events.filter(e => e.status === 'acknowledged').length;

    const total = readings.length + anomalies.length + events.length;
    const normalScore = (normalReadings / total) * config.stabilityWeights.normal * 100;
    const abnormalScore = (abnormalReadings / total) * config.stabilityWeights.abnormal * 100;
    const timeoutScore = (timeoutAnomalies / total) * config.stabilityWeights.timeout * 100;
    const manualScore = (manualAdjustments / total) * config.stabilityWeights.manual * 100;

    const score = Math.round((normalScore + abnormalScore + timeoutScore + manualScore) * 10) / 10;

    return {
      score,
      breakdown: {
        normal: Math.round(normalScore * 10) / 10,
        abnormal: Math.round(abnormalScore * 10) / 10,
        timeout: Math.round(timeoutScore * 10) / 10,
        manual: Math.round(manualScore * 10) / 10
      }
    };
  }

  private isOverdue(anomaly: AnomalyRecord): boolean {
    if (!anomaly.deadline) return false;
    return new Date(anomaly.deadline).getTime() < Date.now();
  }

  calculateGradeARatio(): number {
    const grades = storageService.getGrades();
    if (grades.length === 0) return 0;

    const gradeAItems = grades.filter(g => g.grade === 'A');
    return Math.round((gradeAItems.length / grades.length) * 100 * 10) / 10;
  }

  generateAnomalyFromReading(reading: EnvironmentReading): AnomalyRecord | null {
    if (!this.checkCriticalAnomaly(reading)) {
      return null;
    }

    const existingAnomaly = storageService.getAnomalies().find(
      a => a.blockId === reading.id && a.type === 'temperature'
    );

    if (existingAnomaly) {
      return null;
    }

    const isTemp = this.checkTemperatureExceed(reading);
    const isHumidity = this.checkHumidityExceed(reading);

    const newAnomaly: AnomalyRecord = {
      id: `ANM-${Date.now()}`,
      name: `${reading.name}-自动生成异常`,
      status: 'open',
      severity: 'critical',
      type: isTemp ? 'temperature' : 'humidity',
      blockId: reading.id,
      deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      responsible: reading.responsible,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      remark: `环境读数${isTemp ? '温度' : '湿度'}越界，系统自动生成`
    };

    return newAnomaly;
  }

  getStatistics(): Statistics {
    const blocks = storageService.getBlocks();
    const batches = storageService.getBatches();
    const tasks = storageService.getTasks();
    const anomalies = storageService.getAnomalies();
    const grades = storageService.getGrades();

    return {
      totalBlocks: blocks.length,
      activeBlocks: blocks.filter(b => b.status === 'active').length,
      totalBatches: batches.length,
      readyBatches: batches.filter(b => b.status === 'ready').length,
      pendingTasks: tasks.filter(t => t.status === 'pending').length,
      completedTasks: tasks.filter(t => t.status === 'completed').length,
      delayedTasks: tasks.filter(t => t.status === 'delayed').length,
      openAnomalies: anomalies.filter(a => a.status === 'open' || a.status === 'investigating').length,
      resolvedAnomalies: anomalies.filter(a => a.status === 'resolved' || a.status === 'closed').length,
      gradeARatio: this.calculateGradeARatio(),
      harvestOnTimeRate: this.calculateHarvestOnTimeRate(),
      environmentStabilityScore: this.calculateEnvironmentStability().score,
      stabilityBreakdown: this.calculateEnvironmentStability().breakdown
    };
  }
}

export const rulesService = RulesService.getInstance();
