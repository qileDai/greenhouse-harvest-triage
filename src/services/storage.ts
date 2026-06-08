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
  RuleConfig
} from '../types';
import { getSeedData, defaultRuleConfig } from '../data/seed-data';

const STORAGE_KEYS = {
  blocks: 'greenhouse_blocks',
  batches: 'greenhouse_batches',
  readings: 'greenhouse_readings',
  tasks: 'greenhouse_tasks',
  grades: 'greenhouse_grades',
  anomalies: 'greenhouse_anomalies',
  handovers: 'greenhouse_handovers',
  processings: 'greenhouse_processings',
  events: 'greenhouse_events',
  ruleConfig: 'greenhouse_rule_config',
  initialized: 'greenhouse_initialized'
} as const;

export class StorageService {
  private static instance: StorageService;

  private constructor() {}

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  private get<T>(key: string, defaultValue: T): T {
    try {
      const stored = localStorage.getItem(key);
      if (stored === null) {
        return defaultValue;
      }
      return JSON.parse(stored) as T;
    } catch {
      return defaultValue;
    }
  }

  private set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  private remove(key: string): void {
    localStorage.removeItem(key);
  }

  isInitialized(): boolean {
    return this.get(STORAGE_KEYS.initialized, false);
  }

  initialize(): void {
    if (this.isInitialized()) {
      return;
    }

    const seedData = getSeedData();

    this.set(STORAGE_KEYS.blocks, seedData.blocks);
    this.set(STORAGE_KEYS.batches, seedData.batches);
    this.set(STORAGE_KEYS.readings, seedData.readings);
    this.set(STORAGE_KEYS.tasks, seedData.tasks);
    this.set(STORAGE_KEYS.grades, seedData.grades);
    this.set(STORAGE_KEYS.anomalies, seedData.anomalies);
    this.set(STORAGE_KEYS.handovers, seedData.handovers);
    this.set(STORAGE_KEYS.processings, seedData.processings);
    this.set(STORAGE_KEYS.events, seedData.events);
    this.set(STORAGE_KEYS.ruleConfig, defaultRuleConfig);
    this.set(STORAGE_KEYS.initialized, true);
  }

  reset(): void {
    Object.values(STORAGE_KEYS).forEach(key => {
      this.remove(key);
    });
  }

  getBlocks(): GreenhouseBlock[] {
    return this.get(STORAGE_KEYS.blocks, []);
  }

  setBlocks(blocks: GreenhouseBlock[]): void {
    this.set(STORAGE_KEYS.blocks, blocks);
  }

  getBatches(): CropBatch[] {
    return this.get(STORAGE_KEYS.batches, []);
  }

  setBatches(batches: CropBatch[]): void {
    this.set(STORAGE_KEYS.batches, batches);
  }

  getReadings(): EnvironmentReading[] {
    return this.get(STORAGE_KEYS.readings, []);
  }

  setReadings(readings: EnvironmentReading[]): void {
    this.set(STORAGE_KEYS.readings, readings);
  }

  getTasks(): HarvestTask[] {
    return this.get(STORAGE_KEYS.tasks, []);
  }

  setTasks(tasks: HarvestTask[]): void {
    this.set(STORAGE_KEYS.tasks, tasks);
  }

  getGrades(): SortingGrade[] {
    return this.get(STORAGE_KEYS.grades, []);
  }

  setGrades(grades: SortingGrade[]): void {
    this.set(STORAGE_KEYS.grades, grades);
  }

  getAnomalies(): AnomalyRecord[] {
    return this.get(STORAGE_KEYS.anomalies, []);
  }

  setAnomalies(anomalies: AnomalyRecord[]): void {
    this.set(STORAGE_KEYS.anomalies, anomalies);
  }

  getHandovers(): HandoverBatch[] {
    return this.get(STORAGE_KEYS.handovers, []);
  }

  setHandovers(handovers: HandoverBatch[]): void {
    this.set(STORAGE_KEYS.handovers, handovers);
  }

  getProcessings(): ProcessingRecord[] {
    return this.get(STORAGE_KEYS.processings, []);
  }

  setProcessings(processings: ProcessingRecord[]): void {
    this.set(STORAGE_KEYS.processings, processings);
  }

  getEvents(): AnomalyEvent[] {
    return this.get(STORAGE_KEYS.events, []);
  }

  setEvents(events: AnomalyEvent[]): void {
    this.set(STORAGE_KEYS.events, events);
  }

  getRuleConfig(): RuleConfig {
    return this.get(STORAGE_KEYS.ruleConfig, defaultRuleConfig);
  }

  setRuleConfig(config: RuleConfig): void {
    this.set(STORAGE_KEYS.ruleConfig, config);
  }

  exportAllData(): string {
    const data = {
      blocks: this.getBlocks(),
      batches: this.getBatches(),
      readings: this.getReadings(),
      tasks: this.getTasks(),
      grades: this.getGrades(),
      anomalies: this.getAnomalies(),
      handovers: this.getHandovers(),
      processings: this.getProcessings(),
      events: this.getEvents(),
      ruleConfig: this.getRuleConfig(),
      exportedAt: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  }

  importData(jsonString: string): { success: boolean; error?: string } {
    try {
      const data = JSON.parse(jsonString);

      if (!data.blocks || !Array.isArray(data.blocks)) {
        return { success: false, error: 'Invalid blocks data' };
      }
      if (!data.batches || !Array.isArray(data.batches)) {
        return { success: false, error: 'Invalid batches data' };
      }
      if (!data.readings || !Array.isArray(data.readings)) {
        return { success: false, error: 'Invalid readings data' };
      }
      if (!data.tasks || !Array.isArray(data.tasks)) {
        return { success: false, error: 'Invalid tasks data' };
      }
      if (!data.grades || !Array.isArray(data.grades)) {
        return { success: false, error: 'Invalid grades data' };
      }
      if (!data.anomalies || !Array.isArray(data.anomalies)) {
        return { success: false, error: 'Invalid anomalies data' };
      }
      if (!data.handovers || !Array.isArray(data.handovers)) {
        return { success: false, error: 'Invalid handovers data' };
      }
      if (!data.processings || !Array.isArray(data.processings)) {
        return { success: false, error: 'Invalid processings data' };
      }
      if (!data.events || !Array.isArray(data.events)) {
        return { success: false, error: 'Invalid events data' };
      }

      this.set(STORAGE_KEYS.blocks, data.blocks);
      this.set(STORAGE_KEYS.batches, data.batches);
      this.set(STORAGE_KEYS.readings, data.readings);
      this.set(STORAGE_KEYS.tasks, data.tasks);
      this.set(STORAGE_KEYS.grades, data.grades);
      this.set(STORAGE_KEYS.anomalies, data.anomalies);
      this.set(STORAGE_KEYS.handovers, data.handovers);
      this.set(STORAGE_KEYS.processings, data.processings);
      this.set(STORAGE_KEYS.events, data.events);

      if (data.ruleConfig) {
        this.set(STORAGE_KEYS.ruleConfig, data.ruleConfig);
      }

      this.set(STORAGE_KEYS.initialized, true);

      return { success: true };
    } catch (e) {
      return { success: false, error: 'Failed to parse JSON data' };
    }
  }
}

export const storageService = StorageService.getInstance();
