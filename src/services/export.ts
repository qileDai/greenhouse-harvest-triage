import { storageService } from './storage';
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

export interface ExportData {
  version: string;
  exportedAt: string;
  blocks: GreenhouseBlock[];
  batches: CropBatch[];
  readings: EnvironmentReading[];
  tasks: HarvestTask[];
  grades: SortingGrade[];
  anomalies: AnomalyRecord[];
  handovers: HandoverBatch[];
  processings: ProcessingRecord[];
  events: AnomalyEvent[];
  ruleConfig: RuleConfig;
}

export class ExportService {
  private static instance: ExportService;

  private constructor() {}

  static getInstance(): ExportService {
    if (!ExportService.instance) {
      ExportService.instance = new ExportService();
    }
    return ExportService.instance;
  }

  exportToJSON(): string {
    const data: ExportData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      blocks: storageService.getBlocks(),
      batches: storageService.getBatches(),
      readings: storageService.getReadings(),
      tasks: storageService.getTasks(),
      grades: storageService.getGrades(),
      anomalies: storageService.getAnomalies(),
      handovers: storageService.getHandovers(),
      processings: storageService.getProcessings(),
      events: storageService.getEvents(),
      ruleConfig: storageService.getRuleConfig()
    };

    return JSON.stringify(data, null, 2);
  }

  exportToCSV(): string {
    const blocks = storageService.getBlocks();
    const batches = storageService.getBatches();
    const readings = storageService.getReadings();
    const tasks = storageService.getTasks();
    const anomalies = storageService.getAnomalies();

    const lines: string[] = [];

    lines.push('=== 温室区块 ===');
    lines.push('编号,名称,状态,负责人,床位数,创建时间,更新时间,备注');
    blocks.forEach(b => {
      lines.push(`${b.id},${b.name},${b.status},${b.responsible},${b.beds},${b.createdAt},${b.updatedAt},"${b.remark}"`);
    });

    lines.push('');
    lines.push('=== 作物批次 ===');
    lines.push('编号,名称,状态,负责人,基质水分(%),创建时间,更新时间,备注');
    batches.forEach(b => {
      lines.push(`${b.id},${b.name},${b.status},${b.responsible},${b.substrateMoisture},${b.createdAt},${b.updatedAt},"${b.remark}"`);
    });

    lines.push('');
    lines.push('=== 环境读数 ===');
    lines.push('编号,名称,状态,负责人,采收筐号,温度(°C),湿度(%),创建时间,更新时间,备注');
    readings.forEach(r => {
      lines.push(`${r.id},${r.name},${r.status},${r.responsible},${r.harvestBasketNo},${r.temperature},${r.humidity},${r.createdAt},${r.updatedAt},"${r.remark}"`);
    });

    lines.push('');
    lines.push('=== 采收任务 ===');
    lines.push('编号,名称,状态,负责人,分级标签,区块ID,批次ID,计划时间,创建时间,更新时间,备注');
    tasks.forEach(t => {
      lines.push(`${t.id},${t.name},${t.status},${t.responsible},${t.gradeLabel},${t.blockId},${t.batchId},${t.scheduledTime},${t.createdAt},${t.updatedAt},"${t.remark}"`);
    });

    lines.push('');
    lines.push('=== 异常记录 ===');
    lines.push('编号,名称,状态,严重程度,异常类型,区块ID,关闭时限,负责人,创建时间,更新时间,备注');
    anomalies.forEach(a => {
      lines.push(`${a.id},${a.name},${a.status},${a.severity},${a.type},${a.blockId},${a.deadline},${a.responsible},${a.createdAt},${a.updatedAt},"${a.remark}"`);
    });

    return lines.join('\n');
  }

  downloadJSON(): void {
    const json = this.exportToJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `greenhouse-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  downloadCSV(): void {
    const csv = this.exportToCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `greenhouse-data-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  importFromJSON(fileContent: string): { success: boolean; error?: string; recordCount?: number } {
    try {
      const data = JSON.parse(fileContent) as ExportData;

      if (!this.validateImportData(data)) {
        return { success: false, error: 'Invalid data format' };
      }

      const result = storageService.importData(fileContent);

      if (result.success) {
        const totalRecords =
          data.blocks.length +
          data.batches.length +
          data.readings.length +
          data.tasks.length +
          data.grades.length +
          data.anomalies.length +
          data.handovers.length +
          data.processings.length +
          data.events.length;

        return { success: true, recordCount: totalRecords };
      }

      return { success: false, error: result.error };
    } catch (e) {
      return { success: false, error: 'Failed to parse file' };
    }
  }

  private validateImportData(data: ExportData): boolean {
    if (!data.version || !data.exportedAt) return false;
    if (!Array.isArray(data.blocks)) return false;
    if (!Array.isArray(data.batches)) return false;
    if (!Array.isArray(data.readings)) return false;
    if (!Array.isArray(data.tasks)) return false;
    if (!Array.isArray(data.grades)) return false;
    if (!Array.isArray(data.anomalies)) return false;
    return true;
  }

  resetToSeed(): void {
    storageService.reset();
    storageService.initialize();
  }
}

export const exportService = ExportService.getInstance();
