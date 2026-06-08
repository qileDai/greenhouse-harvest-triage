import { describe, it, expect, beforeEach } from 'vitest';
import { RulesService } from '../../src/services/rules';
import { StorageService } from '../../src/services/storage';
import type { AnomalyRecord, EnvironmentReading, HarvestTask, AnomalyEvent } from '../../src/types';

describe('RulesService', () => {
  let rulesService: RulesService;
  let storageService: StorageService;

  beforeEach(() => {
    localStorage.clear();
    storageService = StorageService.getInstance();
    storageService.initialize();
    rulesService = RulesService.getInstance();
  });

  describe('Temperature & Humidity Threshold', () => {
    it('should detect temperature exceed', () => {
      const reading: EnvironmentReading = {
        id: 'test-1',
        name: '测试读数',
        status: 'warning',
        responsible: '张三',
        harvestBasketNo: 'BK-001',
        temperature: 35,
        humidity: 60,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        remark: ''
      };

      expect(rulesService.checkTemperatureExceed(reading)).toBe(true);
    });

    it('should detect humidity exceed', () => {
      const reading: EnvironmentReading = {
        id: 'test-2',
        name: '测试读数',
        status: 'warning',
        responsible: '张三',
        harvestBasketNo: 'BK-002',
        temperature: 25,
        humidity: 95,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        remark: ''
      };

      expect(rulesService.checkHumidityExceed(reading)).toBe(true);
    });

    it('should not flag normal readings', () => {
      const reading: EnvironmentReading = {
        id: 'test-3',
        name: '测试读数',
        status: 'normal',
        responsible: '张三',
        harvestBasketNo: 'BK-003',
        temperature: 22,
        humidity: 65,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        remark: ''
      };

      expect(rulesService.checkCriticalAnomaly(reading)).toBe(false);
    });
  });

  describe('Anomaly Closure Rules', () => {
    it('should not allow closing critical anomaly with unresolved events', () => {
      const anomaly: AnomalyRecord = {
        id: 'anomaly-test-1',
        name: '温度严重越界',
        status: 'open',
        responsible: '李四',
        severity: 'critical',
        type: 'temperature',
        blockId: 'block-1',
        deadline: new Date(Date.now() + 86400000).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        remark: ''
      };

      const unresolvedEvent: AnomalyEvent = {
        id: 'event-unresolved-1',
        name: '未解决事件',
        status: 'triggered',
        responsible: '测试员',
        gradeLabel: 'A',
        anomalyRecordId: 'anomaly-test-1',
        eventType: 'temp_exceed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        remark: ''
      };

      storageService.setEvents([unresolvedEvent]);
      const result = rulesService.canCloseAnomaly(anomaly);
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain('高优先级异常');
    });

    it('should allow closing normal severity anomaly', () => {
      const anomaly: AnomalyRecord = {
        id: 'anomaly-test-2',
        name: '一般延迟',
        status: 'resolved',
        responsible: '李四',
        severity: 'low',
        type: 'delay',
        blockId: 'block-1',
        deadline: new Date(Date.now() + 86400000).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        remark: ''
      };

      const result = rulesService.canCloseAnomaly(anomaly);
      expect(result.allowed).toBe(true);
    });
  });

  describe('Harvest Task Closure Rules', () => {
    it('should not allow closing task with open delay anomalies', () => {
      const task: HarvestTask = {
        id: 'task-test-1',
        name: '采收任务-001',
        status: 'pending',
        responsible: '王五',
        gradeLabel: 'A',
        blockId: 'block-1',
        batchId: 'batch-1',
        scheduledTime: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        remark: ''
      };

      const result = rulesService.canCloseTask(task);
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain('采收延迟');
    });
  });

  describe('Resource Conflict Detection', () => {
    it('should return alternatives when conflict exists', () => {
      const reading: EnvironmentReading = {
        id: 'reading-conflict-1',
        name: '冲突读数',
        status: 'normal',
        responsible: '测试员',
        harvestBasketNo: 'BK-100',
        temperature: 22,
        humidity: 65,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        remark: ''
      };

      const scheduledTime = new Date().toISOString();

      const existingTask: HarvestTask = {
        id: 'existing-task-1',
        name: '已存在的任务',
        status: 'pending',
        responsible: '其他人员',
        gradeLabel: 'A',
        blockId: 'block-1',
        batchId: 'batch-1',
        scheduledTime: new Date(Date.now() + 1000 * 60 * 30).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        remark: ''
      };

      storageService.setTasks([existingTask]);
      const result = rulesService.checkResourceConflict(reading, scheduledTime);

      expect(result.hasConflict).toBe(true);
      expect(result.alternatives).toBeDefined();
      expect(result.alternatives?.length).toBeGreaterThan(0);
    });
  });

  describe('Harvest On-Time Rate Calculation', () => {
    it('should calculate rate based on weighted factors', () => {
      const rate = rulesService.calculateHarvestOnTimeRate();
      expect(typeof rate).toBe('number');
      expect(rate).toBeGreaterThanOrEqual(0);
      expect(rate).toBeLessThanOrEqual(100);
    });
  });
});