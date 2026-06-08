<script lang="ts">
  import type { EnvironmentReading } from '../../types';
  import Badge from '../common/Badge.svelte';
  import { formatDate, formatTemperature, formatHumidity, getStatusColor } from '../../utils/formatters';

  export let reading: EnvironmentReading;
  export let onClick: () => void = () => {};

  const statusMap: Record<string, { label: string; variant: 'success' | 'warning' | 'danger' | 'info' }> = {
    normal: { label: '正常', variant: 'success' },
    warning: { label: '警告', variant: 'warning' },
    critical: { label: '严重', variant: 'danger' },
    resolved: { label: '已解决', variant: 'info' }
  };

  $: status = statusMap[reading.status] || { label: reading.status, variant: 'default' };
  $: isOverThreshold = reading.temperature > 30 || reading.humidity > 85;
</script>

<button class="reading-card" class:alert={isOverThreshold} on:click={onClick}>
  <div class="card-header">
    <div class="card-title-row">
      <h3 class="card-title">{reading.name}</h3>
      <Badge label={status.label} value={reading.status} variant={status.variant} size="sm" />
    </div>
    <span class="card-id">{reading.id}</span>
  </div>

  <div class="card-metrics">
    <div class="metric">
      <span class="metric-icon">🌡️</span>
      <span class="metric-value" style="color: {reading.temperature > 30 ? '#ef4444' : '#1e293b'}">
        {formatTemperature(reading.temperature)}
      </span>
    </div>
    <div class="metric">
      <span class="metric-icon">💧</span>
      <span class="metric-value" style="color: {reading.humidity > 85 ? '#ef4444' : '#1e293b'}">
        {formatHumidity(reading.humidity)}
      </span>
    </div>
  </div>

  <div class="card-info">
    <div class="info-row">
      <span class="info-label">采收筐号</span>
      <span class="info-value">{reading.harvestBasketNo}</span>
    </div>
    <div class="info-row">
      <span class="info-label">负责人</span>
      <span class="info-value">{reading.responsible}</span>
    </div>
  </div>

  {#if reading.remark}
    <div class="card-remark">
      <span class="remark-text">{reading.remark}</span>
    </div>
  {/if}
</button>

<style>
  .reading-card {
    width: 100%;
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;
  }

  .reading-card:hover {
    border-color: #3b82f6;
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
  }

  .reading-card.alert {
    border-color: #fee2e2;
    background: #fefafafa;
  }

  .card-header {
    margin-bottom: 12px;
  }

  .card-title-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 4px;
  }

  .card-title {
    font-size: 14px;
    font-weight: 600;
    color: #1e293b;
  }

  .card-id {
    font-size: 11px;
    color: #94a3b8;
  }

  .card-metrics {
    display: flex;
    gap: 20px;
    margin-bottom: 12px;
    padding: 12px;
    background: #f8fafc;
    border-radius: 8px;
  }

  .metric {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .metric-icon {
    font-size: 16px;
  }

  .metric-value {
    font-size: 16px;
    font-weight: 600;
  }

  .card-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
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
