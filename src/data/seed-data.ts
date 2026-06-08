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

export const defaultRuleConfig: RuleConfig = {
  temperatureThreshold: 30,
  humidityThreshold: 85,
  exceedDurationMinutes: 30,
  weights: {
    blockStatus: 0.3,
    batchIntegrity: 0.3,
    readingTimeliness: 0.25,
    anomalyCount: 0.15
  },
  stabilityWeights: {
    normal: 0.4,
    abnormal: 0.25,
    timeout: 0.2,
    manual: 0.15
  }
};

export const seedBlocks: GreenhouseBlock[] = [
  {
    id: 'BLK-A01',
    name: 'A区-01号区块',
    status: 'active',
    responsible: '张管理员',
    beds: 20,
    createdAt: '2024-01-15T08:00:00Z',
    updatedAt: '2024-06-20T14:30:00Z',
    remark: '主要种植番茄品种'
  },
  {
    id: 'BLK-A02',
    name: 'A区-02号区块',
    status: 'active',
    responsible: '张管理员',
    beds: 18,
    createdAt: '2024-01-15T08:30:00Z',
    updatedAt: '2024-06-21T09:00:00Z',
    remark: '黄瓜种植区'
  },
  {
    id: 'BLK-B01',
    name: 'B区-01号区块',
    status: 'maintenance',
    responsible: '李管理员',
    beds: 25,
    createdAt: '2024-02-10T10:00:00Z',
    updatedAt: '2024-06-18T16:00:00Z',
    remark: '设备维护中'
  },
  {
    id: 'BLK-B02',
    name: 'B区-02号区块',
    status: 'active',
    responsible: '李管理员',
    beds: 22,
    createdAt: '2024-02-10T10:30:00Z',
    updatedAt: '2024-06-22T11:00:00Z',
    remark: '辣椒种植区'
  },
  {
    id: 'BLK-C01',
    name: 'C区-01号区块',
    status: 'inactive',
    responsible: '王管理员',
    beds: 30,
    createdAt: '2024-03-05T09:00:00Z',
    updatedAt: '2024-06-15T08:00:00Z',
    remark: '休耕中'
  }
];

export const seedBatches: CropBatch[] = [
  {
    id: 'BTH-2024-001',
    name: '2024年春季番茄第一批',
    status: 'ready',
    responsible: '张管理员',
    substrateMoisture: 62,
    createdAt: '2024-03-01T08:00:00Z',
    updatedAt: '2024-06-20T14:00:00Z',
    remark: '预计6月底采收'
  },
  {
    id: 'BTH-2024-002',
    name: '2024年春季番茄第二批',
    status: 'growing',
    responsible: '张管理员',
    substrateMoisture: 58,
    createdAt: '2024-03-15T08:00:00Z',
    updatedAt: '2024-06-21T10:00:00Z',
    remark: '生长周期第95天'
  },
  {
    id: 'BTH-2024-003',
    name: '2024年春季黄瓜第一批',
    status: 'harvested',
    responsible: '张管理员',
    substrateMoisture: 75,
    createdAt: '2024-02-20T08:00:00Z',
    updatedAt: '2024-06-10T16:00:00Z',
    remark: '已全部采收'
  },
  {
    id: 'BTH-2024-004',
    name: '2024年春季黄瓜第二批',
    status: 'ready',
    responsible: '张管理员',
    substrateMoisture: 72,
    createdAt: '2024-03-10T08:00:00Z',
    updatedAt: '2024-06-22T09:00:00Z',
    remark: '采收窗口已安排'
  },
  {
    id: 'BTH-2024-005',
    name: '2024年夏季辣椒第一批',
    status: 'growing',
    responsible: '李管理员',
    substrateMoisture: 65,
    createdAt: '2024-04-01T08:00:00Z',
    updatedAt: '2024-06-21T11:00:00Z',
    remark: '开花期'
  },
  {
    id: 'BTH-2024-006',
    name: '2024年夏季辣椒第二批',
    status: 'cancelled',
    responsible: '李管理员',
    substrateMoisture: 45,
    createdAt: '2024-04-15T08:00:00Z',
    updatedAt: '2024-06-05T14:00:00Z',
    remark: '因病害取消'
  }
];

export const seedReadings: EnvironmentReading[] = [
  {
    id: 'RD-2024-001',
    name: 'A区-01号区块-环境记录-20240620',
    status: 'normal',
    responsible: '张管理员',
    harvestBasketNo: 'HK-2024-001',
    temperature: 26,
    humidity: 68,
    createdAt: '2024-06-20T08:00:00Z',
    updatedAt: '2024-06-20T08:00:00Z',
    remark: '正常范围'
  },
  {
    id: 'RD-2024-002',
    name: 'A区-01号区块-环境记录-20240621',
    status: 'warning',
    responsible: '张管理员',
    harvestBasketNo: 'HK-2024-002',
    temperature: 31,
    humidity: 82,
    createdAt: '2024-06-21T08:00:00Z',
    updatedAt: '2024-06-21T08:00:00Z',
    remark: '温度偏高'
  },
  {
    id: 'RD-2024-003',
    name: 'A区-02号区块-环境记录-20240620',
    status: 'critical',
    responsible: '张管理员',
    harvestBasketNo: 'HK-2024-003',
    temperature: 34,
    humidity: 88,
    createdAt: '2024-06-20T14:00:00Z',
    updatedAt: '2024-06-20T14:30:00Z',
    remark: '温湿度越界'
  },
  {
    id: 'RD-2024-004',
    name: 'B区-02号区块-环境记录-20240621',
    status: 'normal',
    responsible: '李管理员',
    harvestBasketNo: 'HK-2024-004',
    temperature: 25,
    humidity: 65,
    createdAt: '2024-06-21T08:00:00Z',
    updatedAt: '2024-06-21T08:00:00Z',
    remark: '正常'
  },
  {
    id: 'RD-2024-005',
    name: 'B区-02号区块-环境记录-20240622',
    status: 'resolved',
    responsible: '李管理员',
    harvestBasketNo: 'HK-2024-005',
    temperature: 28,
    humidity: 70,
    createdAt: '2024-06-22T08:00:00Z',
    updatedAt: '2024-06-22T10:00:00Z',
    remark: '已恢复正常'
  },
  {
    id: 'RD-2024-006',
    name: 'A区-01号区块-环境记录-20240619',
    status: 'warning',
    responsible: '张管理员',
    harvestBasketNo: 'HK-2024-006',
    temperature: 30,
    humidity: 80,
    createdAt: '2024-06-19T16:00:00Z',
    updatedAt: '2024-06-19T16:00:00Z',
    remark: '需关注'
  },
  {
    id: 'RD-2024-007',
    name: 'A区-02号区块-环境记录-20240619',
    status: 'critical',
    responsible: '张管理员',
    harvestBasketNo: 'HK-2024-007',
    temperature: 35,
    humidity: 90,
    createdAt: '2024-06-19T12:00:00Z',
    updatedAt: '2024-06-19T12:30:00Z',
    remark: '严重越界'
  }
];

export const seedTasks: HarvestTask[] = [
  {
    id: 'TSK-2024-001',
    name: '番茄第一批采收任务',
    status: 'completed',
    responsible: '王组长',
    gradeLabel: 'GRADE-A',
    blockId: 'BLK-A01',
    batchId: 'BTH-2024-001',
    scheduledTime: '2024-06-20T06:00:00Z',
    createdAt: '2024-06-15T08:00:00Z',
    updatedAt: '2024-06-20T12:00:00Z',
    remark: '已完成'
  },
  {
    id: 'TSK-2024-002',
    name: '番茄第二批采收任务',
    status: 'pending',
    responsible: '王组长',
    gradeLabel: 'GRADE-A',
    blockId: 'BLK-A01',
    batchId: 'BTH-2024-002',
    scheduledTime: '2024-06-25T06:00:00Z',
    createdAt: '2024-06-18T08:00:00Z',
    updatedAt: '2024-06-18T08:00:00Z',
    remark: '准备中'
  },
  {
    id: 'TSK-2024-003',
    name: '黄瓜第一批采收任务',
    status: 'delayed',
    responsible: '赵组长',
    gradeLabel: 'GRADE-B',
    blockId: 'BLK-A02',
    batchId: 'BTH-2024-003',
    scheduledTime: '2024-06-15T06:00:00Z',
    createdAt: '2024-06-10T08:00:00Z',
    updatedAt: '2024-06-16T10:00:00Z',
    remark: '采收延迟2天'
  },
  {
    id: 'TSK-2024-004',
    name: '黄瓜第二批采收任务',
    status: 'in_progress',
    responsible: '赵组长',
    gradeLabel: 'GRADE-A',
    blockId: 'BLK-A02',
    batchId: 'BTH-2024-004',
    scheduledTime: '2024-06-22T06:00:00Z',
    createdAt: '2024-06-20T08:00:00Z',
    updatedAt: '2024-06-22T06:30:00Z',
    remark: '采收中'
  },
  {
    id: 'TSK-2024-005',
    name: '辣椒采收任务',
    status: 'pending',
    responsible: '钱组长',
    gradeLabel: 'GRADE-C',
    blockId: 'BLK-B02',
    batchId: 'BTH-2024-005',
    scheduledTime: '2024-06-28T06:00:00Z',
    createdAt: '2024-06-21T08:00:00Z',
    updatedAt: '2024-06-21T08:00:00Z',
    remark: '待采收'
  }
];

export const seedGrades: SortingGrade[] = [
  {
    id: 'GRD-2024-001',
    name: '番茄第一批-一级品',
    status: 'shipped',
    responsible: '孙品控',
    handoverNo: 'HJ-2024-001',
    grade: 'A',
    createdAt: '2024-06-20T14:00:00Z',
    updatedAt: '2024-06-21T10:00:00Z',
    remark: '已发货'
  },
  {
    id: 'GRD-2024-002',
    name: '番茄第一批-二级品',
    status: 'graded',
    responsible: '孙品控',
    handoverNo: 'HJ-2024-002',
    grade: 'B',
    createdAt: '2024-06-20T14:30:00Z',
    updatedAt: '2024-06-20T18:00:00Z',
    remark: '待发货'
  },
  {
    id: 'GRD-2024-003',
    name: '黄瓜第一批-一级品',
    status: 'shipped',
    responsible: '周品控',
    handoverNo: 'HJ-2024-003',
    grade: 'A',
    createdAt: '2024-06-10T16:00:00Z',
    updatedAt: '2024-06-11T09:00:00Z',
    remark: '已发货'
  },
  {
    id: 'GRD-2024-004',
    name: '黄瓜第一批-二级品',
    status: 'pending',
    responsible: '周品控',
    handoverNo: 'HJ-2024-004',
    grade: 'B',
    createdAt: '2024-06-10T17:00:00Z',
    updatedAt: '2024-06-10T17:00:00Z',
    remark: '待分级'
  },
  {
    id: 'GRD-2024-005',
    name: '番茄第二批-待定',
    status: 'pending',
    responsible: '孙品控',
    handoverNo: 'HJ-2024-005',
    grade: 'A',
    createdAt: '2024-06-22T08:00:00Z',
    updatedAt: '2024-06-22T08:00:00Z',
    remark: '待采收后分级'
  },
  {
    id: 'GRD-2024-006',
    name: '黄瓜第二批-一级品',
    status: 'pending',
    responsible: '周品控',
    handoverNo: 'HJ-2024-006',
    grade: 'A',
    createdAt: '2024-06-22T06:00:00Z',
    updatedAt: '2024-06-22T06:00:00Z',
    remark: '采收中'
  }
];

export const seedAnomalies: AnomalyRecord[] = [
  {
    id: 'ANM-2024-001',
    name: 'A区-01温度越界告警',
    status: 'resolved',
    severity: 'high',
    type: 'temperature',
    blockId: 'BLK-A01',
    deadline: '2024-06-21T12:00:00Z',
    createdAt: '2024-06-20T14:30:00Z',
    updatedAt: '2024-06-20T18:00:00Z',
    remark: '已通风降温'
  },
  {
    id: 'ANM-2024-002',
    name: 'A区-02温湿度双重越界',
    status: 'open',
    severity: 'critical',
    type: 'humidity',
    blockId: 'BLK-A02',
    deadline: '2024-06-22T12:00:00Z',
    createdAt: '2024-06-19T12:30:00Z',
    updatedAt: '2024-06-21T08:00:00Z',
    remark: '处理中'
  },
  {
    id: 'ANM-2024-003',
    name: '黄瓜采收延迟告警',
    status: 'investigating',
    severity: 'medium',
    type: 'delay',
    blockId: 'BLK-A02',
    deadline: '2024-06-18T12:00:00Z',
    createdAt: '2024-06-16T10:00:00Z',
    updatedAt: '2024-06-17T09:00:00Z',
    remark: '原因调查中'
  },
  {
    id: 'ANM-2024-004',
    name: 'B区-02等级混装投诉',
    status: 'closed',
    severity: 'low',
    type: 'mixing',
    blockId: 'BLK-B02',
    deadline: '2024-06-15T12:00:00Z',
    createdAt: '2024-06-14T16:00:00Z',
    updatedAt: '2024-06-15T10:00:00Z',
    remark: '已重新分级'
  },
  {
    id: 'ANM-2024-005',
    name: 'C区-01设备异常',
    status: 'open',
    severity: 'medium',
    type: 'temperature',
    blockId: 'BLK-C01',
    deadline: '2024-06-25T12:00:00Z',
    createdAt: '2024-06-21T10:00:00Z',
    updatedAt: '2024-06-21T10:00:00Z',
    remark: '待维修'
  },
  {
    id: 'ANM-2024-006',
    name: '番茄第一批采收延迟',
    status: 'resolved',
    severity: 'low',
    type: 'delay',
    blockId: 'BLK-A01',
    deadline: '2024-06-21T18:00:00Z',
    createdAt: '2024-06-20T08:00:00Z',
    updatedAt: '2024-06-20T14:00:00Z',
    remark: '已按时完成'
  }
];

export const seedHandovers: HandoverBatch[] = [
  {
    id: 'HDO-2024-001',
    name: '番茄第一批交接',
    status: 'received',
    responsible: '张管理员',
    substrateMoisture: 60,
    batchIds: ['BTH-2024-001'],
    createdAt: '2024-06-20T12:00:00Z',
    updatedAt: '2024-06-21T10:00:00Z',
    remark: '已接收'
  },
  {
    id: 'HDO-2024-002',
    name: '黄瓜第一批交接',
    status: 'handed_over',
    responsible: '张管理员',
    substrateMoisture: 73,
    batchIds: ['BTH-2024-003'],
    createdAt: '2024-06-10T16:30:00Z',
    updatedAt: '2024-06-11T08:00:00Z',
    remark: '已交接'
  },
  {
    id: 'HDO-2024-003',
    name: '黄瓜第二批交接',
    status: 'pending',
    responsible: '张管理员',
    substrateMoisture: 71,
    batchIds: ['BTH-2024-004'],
    createdAt: '2024-06-22T12:00:00Z',
    updatedAt: '2024-06-22T12:00:00Z',
    remark: '待交接'
  }
];

export const seedProcessings: ProcessingRecord[] = [
  {
    id: 'PRC-2024-001',
    name: 'A区-01温控处理',
    status: 'completed',
    responsible: '张管理员',
    harvestBasketNo: 'HK-2024-001',
    anomalyId: 'ANM-2024-001',
    createdAt: '2024-06-20T14:30:00Z',
    updatedAt: '2024-06-20T18:00:00Z',
    remark: '开启通风'
  },
  {
    id: 'PRC-2024-002',
    name: 'A区-02湿控处理',
    status: 'processing',
    responsible: '张管理员',
    harvestBasketNo: 'HK-2024-003',
    anomalyId: 'ANM-2024-002',
    createdAt: '2024-06-19T12:30:00Z',
    updatedAt: '2024-06-21T08:00:00Z',
    remark: '除湿中'
  },
  {
    id: 'PRC-2024-003',
    name: '黄瓜延迟复核',
    status: 'completed',
    responsible: '赵组长',
    harvestBasketNo: 'HK-2024-006',
    anomalyId: 'ANM-2024-003',
    createdAt: '2024-06-17T09:00:00Z',
    updatedAt: '2024-06-18T14:00:00Z',
    remark: '已安排补采'
  }
];

export const seedEvents: AnomalyEvent[] = [
  {
    id: 'EVT-2024-001',
    name: '温度超限事件-001',
    status: 'resolved',
    responsible: '张管理员',
    gradeLabel: 'GRADE-A',
    anomalyRecordId: 'ANM-2024-001',
    eventType: 'temp_exceed',
    createdAt: '2024-06-20T14:00:00Z',
    updatedAt: '2024-06-20T18:00:00Z',
    remark: '已解决'
  },
  {
    id: 'EVT-2024-002',
    name: '温湿度双重超限事件',
    status: 'acknowledged',
    responsible: '张管理员',
    gradeLabel: 'GRADE-B',
    anomalyRecordId: 'ANM-2024-002',
    eventType: 'humidity_exceed',
    createdAt: '2024-06-19T12:00:00Z',
    updatedAt: '2024-06-21T08:00:00Z',
    remark: '处理中'
  },
  {
    id: 'EVT-2024-003',
    name: '采收延迟事件-001',
    status: 'resolved',
    responsible: '赵组长',
    gradeLabel: 'GRADE-B',
    anomalyRecordId: 'ANM-2024-003',
    eventType: 'harvest_delay',
    createdAt: '2024-06-16T10:00:00Z',
    updatedAt: '2024-06-18T14:00:00Z',
    remark: '已补采'
  },
  {
    id: 'EVT-2024-004',
    name: '等级混装事件-001',
    status: 'resolved',
    responsible: '周品控',
    gradeLabel: 'GRADE-C',
    anomalyRecordId: 'ANM-2024-004',
    eventType: 'grade_mix',
    createdAt: '2024-06-14T16:00:00Z',
    updatedAt: '2024-06-15T10:00:00Z',
    remark: '已重新分级'
  },
  {
    id: 'EVT-2024-005',
    name: '设备温控失效事件',
    status: 'triggered',
    responsible: '李管理员',
    gradeLabel: 'GRADE-A',
    anomalyRecordId: 'ANM-2024-005',
    eventType: 'temp_exceed',
    createdAt: '2024-06-21T10:00:00Z',
    updatedAt: '2024-06-21T10:00:00Z',
    remark: '待处理'
  }
];

export interface SeedData {
  blocks: GreenhouseBlock[];
  batches: CropBatch[];
  readings: EnvironmentReading[];
  tasks: HarvestTask[];
  grades: SortingGrade[];
  anomalies: AnomalyRecord[];
  handovers: HandoverBatch[];
  processings: ProcessingRecord[];
  events: AnomalyEvent[];
}

export function getSeedData(): SeedData {
  return {
    blocks: seedBlocks,
    batches: seedBatches,
    readings: seedReadings,
    tasks: seedTasks,
    grades: seedGrades,
    anomalies: seedAnomalies,
    handovers: seedHandovers,
    processings: seedProcessings,
    events: seedEvents
  };
}
