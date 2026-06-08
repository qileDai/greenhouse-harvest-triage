import { describe, it, expect, beforeEach } from 'vitest';
import { StorageService } from '../../src/services/storage';
import type { GreenhouseBlock, CropBatch, AnomalyRecord } from '../../src/types';

describe('StorageService', () => {
  let storageService: StorageService;

  beforeEach(() => {
    localStorage.clear();
    storageService = StorageService.getInstance();
  });

  describe('Initialization', () => {
    it('should not be initialized by default', () => {
      expect(storageService.isInitialized()).toBe(false);
    });

    it('should initialize with seed data', () => {
      storageService.initialize();
      expect(storageService.isInitialized()).toBe(true);
    });

    it('should not re-initialize if already initialized', () => {
      storageService.initialize();
      const initialBlocks = storageService.getBlocks();
      storageService.initialize();
      expect(storageService.getBlocks()).toEqual(initialBlocks);
    });
  });

  describe('Data Persistence', () => {
    it('should save and retrieve blocks', () => {
      const blocks: GreenhouseBlock[] = [
        {
          id: 'block-1',
          name: 'A区-1号床',
          status: 'active',
          responsible: '张三',
          beds: 10,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          remark: ''
        }
      ];

      storageService.setBlocks(blocks);
      expect(storageService.getBlocks()).toEqual(blocks);
    });

    it('should save and retrieve batches', () => {
      const batches: CropBatch[] = [
        {
          id: 'batch-1',
          name: '2024-Q1-番茄',
          status: 'growing',
          responsible: '李四',
          substrateMoisture: 65,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          remark: ''
        }
      ];

      storageService.setBatches(batches);
      expect(storageService.getBatches()).toEqual(batches);
    });

    it('should return empty array when no data exists', () => {
      expect(storageService.getBlocks()).toEqual([]);
      expect(storageService.getBatches()).toEqual([]);
      expect(storageService.getAnomalies()).toEqual([]);
    });
  });

  describe('Data Reset', () => {
    it('should clear all data on reset', () => {
      storageService.initialize();
      expect(storageService.isInitialized()).toBe(true);

      storageService.reset();
      expect(storageService.isInitialized()).toBe(false);
      expect(storageService.getBlocks()).toEqual([]);
    });
  });

  describe('Export/Import', () => {
    it('should export all data as JSON', () => {
      storageService.initialize();
      const exported = storageService.exportAllData();
      expect(typeof exported).toBe('string');
      const parsed = JSON.parse(exported);
      expect(parsed).toHaveProperty('blocks');
      expect(parsed).toHaveProperty('batches');
      expect(parsed).toHaveProperty('readings');
      expect(parsed).toHaveProperty('tasks');
      expect(parsed).toHaveProperty('grades');
      expect(parsed).toHaveProperty('anomalies');
      expect(parsed).toHaveProperty('handovers');
      expect(parsed).toHaveProperty('processings');
      expect(parsed).toHaveProperty('events');
      expect(parsed).toHaveProperty('exportedAt');
    });

    it('should import valid JSON data', () => {
      const testData = {
        blocks: [{
          id: 'import-block-1',
          name: '导入区块',
          status: 'active',
          responsible: '测试员',
          beds: 5,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          remark: ''
        }],
        batches: [],
        readings: [],
        tasks: [],
        grades: [],
        anomalies: [],
        handovers: [],
        processings: [],
        events: []
      };

      const result = storageService.importData(JSON.stringify(testData));
      expect(result.success).toBe(true);
      expect(storageService.getBlocks()).toHaveLength(1);
      expect(storageService.getBlocks()[0].id).toBe('import-block-1');
    });

    it('should reject invalid JSON', () => {
      const result = storageService.importData('invalid json');
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject data without required arrays', () => {
      const incompleteData = { blocks: [] };
      const result = storageService.importData(JSON.stringify(incompleteData));
      expect(result.success).toBe(false);
    });
  });

  describe('Rule Configuration', () => {
    it('should store and retrieve rule configuration', () => {
      const config = storageService.getRuleConfig();
      expect(config).toHaveProperty('temperatureThreshold');
      expect(config).toHaveProperty('humidityThreshold');
      expect(config).toHaveProperty('weights');
    });
  });
});