import type { EnvironmentReading, AnomalyRecord, HarvestTask } from '../types';
import { rulesService } from '../services/rules';

export function validateReading(reading: Partial<EnvironmentReading>): string[] {
  const errors: string[] = [];

  if (!reading.name || reading.name.trim() === '') {
    errors.push('名称不能为空');
  }

  if (!reading.harvestBasketNo || reading.harvestBasketNo.trim() === '') {
    errors.push('采收筐号不能为空');
  }

  if (reading.temperature === undefined || reading.temperature === null) {
    errors.push('温度不能为空');
  } else if (reading.temperature < -50 || reading.temperature > 100) {
    errors.push('温度超出有效范围(-50°C ~ 100°C)');
  }

  if (reading.humidity === undefined || reading.humidity === null) {
    errors.push('湿度不能为空');
  } else if (reading.humidity < 0 || reading.humidity > 100) {
    errors.push('湿度超出有效范围(0% ~ 100%)');
  }

  return errors;
}

export function validateTask(task: Partial<HarvestTask>): string[] {
  const errors: string[] = [];

  if (!task.name || task.name.trim() === '') {
    errors.push('名称不能为空');
  }

  if (!task.blockId || task.blockId.trim() === '') {
    errors.push('必须关联区块');
  }

  if (!task.batchId || task.batchId.trim() === '') {
    errors.push('必须关联批次');
  }

  if (!task.scheduledTime) {
    errors.push('计划时间不能为空');
  }

  return errors;
}

export function validateAnomaly(anomaly: Partial<AnomalyRecord>): string[] {
  const errors: string[] = [];

  if (!anomaly.name || anomaly.name.trim() === '') {
    errors.push('名称不能为空');
  }

  if (!anomaly.severity) {
    errors.push('必须选择严重程度');
  }

  if (!anomaly.type) {
    errors.push('必须选择异常类型');
  }

  if (!anomaly.deadline) {
    errors.push('关闭时限不能为空');
  }

  return errors;
}

export function checkTemperatureThreshold(temperature: number): boolean {
  const config = rulesService.getRuleConfig();
  return temperature > config.temperatureThreshold;
}

export function checkHumidityThreshold(humidity: number): boolean {
  const config = rulesService.getRuleConfig();
  return humidity > config.humidityThreshold;
}
