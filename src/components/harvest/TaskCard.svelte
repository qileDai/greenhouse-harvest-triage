<script lang="ts">
  import type { HarvestTask } from '../../types';
  import Badge from '../common/Badge.svelte';
  import { formatDate, formatDateShort } from '../../utils/formatters';

  export let task: HarvestTask;
  export let onClick: () => void = () => {};

  const statusMap: Record<string, { label: string; variant: 'warning' | 'info' | 'success' | 'danger' }> = {
    pending: { label: '待采收', variant: 'warning' },
    in_progress: { label: '采收中', variant: 'info' },
    completed: { label: '已完成', variant: 'success' },
    delayed: { label: '已延迟', variant: 'danger' }
  };

  $: status = statusMap[task.status] || { label: task.status, variant: 'default' };
  $: isOverdue = task.scheduledTime && new Date(task.scheduledTime) < new Date() && task.status !== 'completed';
</script>

<div class="task-card" class:delayed={task.status === 'delayed'} on:click={onClick} role="button" tabindex="0">
  <div class="card-header">
    <h3 class="card-title">{task.name}</h3>
    <Badge label={status.label} value={task.status} variant={status.variant} size="sm" />
  </div>

  <div class="card-body">
    <div class="info-row">
      <span class="info-label">编号</span>
      <span class="info-value">{task.id}</span>
    </div>
    <div class="info-row">
      <span class="info-label">分级标签</span>
      <span class="info-value grade">{task.gradeLabel}</span>
    </div>
    <div class="info-row">
      <span class="info-label">负责人</span>
      <span class="info-value">{task.responsible}</span>
    </div>
    <div class="info-row">
      <span class="info-label">关联区块</span>
      <span class="info-value">{task.blockId}</span>
    </div>
    <div class="info-row">
      <span class="info-label">计划时间</span>
      <span class="info-value" class:overdue={isOverdue}>
        {formatDateShort(task.scheduledTime)}
        {#if isOverdue}
          <span class="overdue-tag">已超时</span>
        {/if}
      </span>
    </div>
  </div>

  {#if task.remark}
    <div class="card-remark">
      <span class="remark-text">{task.remark}</span>
    </div>
  {/if}
</div>

<style>
  .task-card {
    width: 100%;
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;
  }

  .task-card:hover {
    border-color: #3b82f6;
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
  }

  .task-card.delayed {
    border-color: #fee2e2;
    background: #fefafafa;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
  }

  .card-title {
    font-size: 14px;
    font-weight: 600;
    color: #1e293b;
  }

  .card-body {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .info-row {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
  }

  .info-label {
    color: #94a3b8;
  }

  .info-value {
    color: #475569;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .info-value.grade {
    background: #dbeafe;
    color: #1e40af;
    padding: 2px 8px;
    border-radius: 4px;
    font-weight: 500;
  }

  .info-value.overdue {
    color: #ef4444;
  }

  .overdue-tag {
    background: #ef4444;
    color: white;
    padding: 1px 4px;
    border-radius: 3px;
    font-size: 10px;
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
