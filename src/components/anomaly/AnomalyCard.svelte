<script lang="ts">
  import type { AnomalyRecord, Severity } from '../../types';
  import Badge from '../common/Badge.svelte';
  import { formatDateShort, getSeverityColor } from '../../utils/formatters';

  export let anomaly: AnomalyRecord;
  export let onClick: () => void = () => {};
  export let onClose: () => void = () => {};

  const statusMap: Record<string, { label: string; variant: 'danger' | 'warning' | 'success' | 'default' }> = {
    open: { label: '待处理', variant: 'danger' },
    investigating: { label: '调查中', variant: 'warning' },
    resolved: { label: '已解决', variant: 'success' },
    closed: { label: '已关闭', variant: 'default' }
  };

  const typeMap: Record<string, string> = {
    temperature: '温度异常',
    humidity: '湿度异常',
    delay: '采收延迟',
    mixing: '等级混装'
  };

  const severityMap: Record<Severity, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  };

  $: status = statusMap[anomaly.status] || { label: anomaly.status, variant: 'default' };
  $: isOverdue = anomaly.deadline && new Date(anomaly.deadline) < new Date();
</script>

<div class="anomaly-card severity-{anomaly.severity}" on:click={onClick} role="button" tabindex="0" on:keypress>
  <div class="card-header">
    <div class="title-row">
      <span class="severity-indicator" style="background: {getSeverityColor(anomaly.severity)}"></span>
      <h3 class="card-title">{anomaly.name}</h3>
    </div>
    <Badge label={status.label} value={anomaly.status} variant={status.variant} size="sm" />
  </div>

  <div class="card-body">
    <div class="info-grid">
      <div class="info-item">
        <span class="info-label">编号</span>
        <span class="info-value">{anomaly.id}</span>
      </div>
      <div class="info-item">
        <span class="info-label">类型</span>
        <span class="info-value">{typeMap[anomaly.type] || anomaly.type}</span>
      </div>
      <div class="info-item">
        <span class="info-label">严重程度</span>
        <span class="info-value severity" style="color: {getSeverityColor(anomaly.severity)}">
          {severityMap[anomaly.severity]}
        </span>
      </div>
      <div class="info-item">
        <span class="info-label">负责人</span>
        <span class="info-value">{anomaly.responsible}</span>
      </div>
    </div>

    <div class="deadline-row" class:overdue={isOverdue && anomaly.status !== 'closed' && anomaly.status !== 'resolved'}>
      <span class="deadline-icon">⏰</span>
      <span class="deadline-label">关闭时限</span>
      <span class="deadline-value">{formatDateShort(anomaly.deadline)}</span>
      {#if isOverdue && anomaly.status !== 'closed' && anomaly.status !== 'resolved'}
        <span class="overdue-badge">已超时</span>
      {/if}
    </div>
  </div>

  {#if anomaly.remark}
    <div class="card-remark">
      <span class="remark-text">{anomaly.remark}</span>
    </div>
  {/if}
</div>

<style>
  .anomaly-card {
    width: 100%;
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;
    border-left: 4px solid #94a3b8;
  }

  .anomaly-card:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .anomaly-card.severity-critical {
    border-left-color: #dc2626;
    background: #fefafafa;
  }

  .anomaly-card.severity-high {
    border-left-color: #ef4444;
  }

  .anomaly-card.severity-medium {
    border-left-color: #f59e0b;
  }

  .anomaly-card.severity-low {
    border-left-color: #22c55e;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
  }

  .title-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .severity-indicator {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .card-title {
    font-size: 14px;
    font-weight: 600;
    color: #1e293b;
  }

  .card-body {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .info-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .info-label {
    font-size: 11px;
    color: #94a3b8;
  }

  .info-value {
    font-size: 13px;
    color: #475569;
  }

  .info-value.severity {
    font-weight: 600;
  }

  .deadline-row {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 10px;
    background: #f8fafc;
    border-radius: 6px;
    font-size: 12px;
  }

  .deadline-row.overdue {
    background: #fee2e2;
  }

  .deadline-icon {
    font-size: 14px;
  }

  .deadline-label {
    color: #64748b;
  }

  .deadline-value {
    color: #475569;
    font-weight: 500;
  }

  .overdue-badge {
    background: #ef4444;
    color: white;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 10px;
    margin-left: auto;
  }

  .card-remark {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #f1f5f9;
  }

  .remark-text {
    font-size: 12px;
    color: #64748b;
  }
</style>
