export type BlockStatus = 'active' | 'inactive' | 'maintenance';
export type BatchStatus = 'growing' | 'ready' | 'harvested' | 'cancelled';
export type ReadingStatus = 'normal' | 'warning' | 'critical' | 'resolved';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'delayed';
export type GradeStatus = 'pending' | 'graded' | 'shipped';
export type AnomalyStatus = 'open' | 'investigating' | 'resolved' | 'closed';
export type Severity = 'low' | 'medium' | 'high' | 'critical';
export type AnomalyType = 'temperature' | 'humidity' | 'delay' | 'mixing';
export type Grade = 'A' | 'B' | 'C' | 'reject';
export type HandoverStatus = 'pending' | 'handed_over' | 'received';
export type ProcessingStatus = 'created' | 'processing' | 'completed';
export type EventStatus = 'triggered' | 'acknowledged' | 'resolved';
export type EventType = 'temp_exceed' | 'humidity_exceed' | 'harvest_delay' | 'grade_mix';

export interface BaseEntity {
  id: string;
  name: string;
  status: string;
  responsible: string;
  createdAt: string;
  updatedAt: string;
  remark: string;
}

export interface GreenhouseBlock extends BaseEntity {
  status: BlockStatus;
  beds: number;
}

export interface CropBatch extends BaseEntity {
  status: BatchStatus;
  substrateMoisture: number;
}

export interface EnvironmentReading extends BaseEntity {
  status: ReadingStatus;
  harvestBasketNo: string;
  temperature: number;
  humidity: number;
}

export interface HarvestTask extends BaseEntity {
  status: TaskStatus;
  gradeLabel: string;
  blockId: string;
  batchId: string;
  scheduledTime: string;
}

export interface SortingGrade extends BaseEntity {
  status: GradeStatus;
  handoverNo: string;
  grade: Grade;
}

export interface AnomalyRecord extends BaseEntity {
  status: AnomalyStatus;
  severity: Severity;
  type: AnomalyType;
  blockId: string;
  deadline: string;
}

export interface HandoverBatch extends BaseEntity {
  status: HandoverStatus;
  substrateMoisture: number;
  batchIds: string[];
}

export interface ProcessingRecord extends BaseEntity {
  status: ProcessingStatus;
  harvestBasketNo: string;
  anomalyId: string;
}

export interface AnomalyEvent extends BaseEntity {
  status: EventStatus;
  gradeLabel: string;
  anomalyRecordId: string;
  eventType: EventType;
}

export interface Statistics {
  totalBlocks: number;
  activeBlocks: number;
  totalBatches: number;
  readyBatches: number;
  pendingTasks: number;
  completedTasks: number;
  delayedTasks: number;
  openAnomalies: number;
  resolvedAnomalies: number;
  gradeARatio: number;
  harvestOnTimeRate: number;
  environmentStabilityScore: number;
  stabilityBreakdown: {
    normal: number;
    abnormal: number;
    timeout: number;
    manual: number;
  };
}

export interface RuleConfig {
  temperatureThreshold: number;
  humidityThreshold: number;
  exceedDurationMinutes: number;
  weights: {
    blockStatus: number;
    batchIntegrity: number;
    readingTimeliness: number;
    anomalyCount: number;
  };
  stabilityWeights: {
    normal: number;
    abnormal: number;
    timeout: number;
    manual: number;
  };
}

export interface NavigationItem {
  path: string;
  label: string;
  icon: string;
}

declare global {
  interface Window {
    __APP_READY__: boolean;
  }
}
