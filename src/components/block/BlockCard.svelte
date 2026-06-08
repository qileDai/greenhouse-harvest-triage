<script lang="ts">
  import type { GreenhouseBlock } from '../../types';
  import Badge from '../common/Badge.svelte';
  import { formatDateShort } from '../../utils/formatters';

  export let block: GreenhouseBlock;
  export let onClick: () => void = () => {};

  const statusMap: Record<string, { label: string; variant: 'success' | 'warning' | 'danger' }> = {
    active: { label: '运行中', variant: 'success' },
    inactive: { label: '已停用', variant: 'danger' },
    maintenance: { label: '维护中', variant: 'warning' }
  };

  $: status = statusMap[block.status] || { label: block.status, variant: 'default' };
</script>

<button class="block-card" on:click={onClick}>
  <div class="card-header">
    <h3 class="card-title">{block.name}</h3>
    <Badge label={status.label} value={block.status} variant={status.variant} size="sm" />
  </div>

  <div class="card-body">
    <div class="card-info">
      <span class="info-label">编号</span>
      <span class="info-value">{block.id}</span>
    </div>
    <div class="card-info">
      <span class="info-label">负责人</span>
      <span class="info-value">{block.responsible}</span>
    </div>
    <div class="card-info">
      <span class="info-label">床位数</span>
      <span class="info-value">{block.beds}</span>
    </div>
    <div class="card-info">
      <span class="info-label">更新时间</span>
      <span class="info-value">{formatDateShort(block.updatedAt)}</span>
    </div>
  </div>

  {#if block.remark}
    <div class="card-remark">
      <span class="remark-text">{block.remark}</span>
    </div>
  {/if}
</button>

<style>
  .block-card {
    width: 100%;
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;
  }

  .block-card:hover {
    border-color: #3b82f6;
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
  }

  .card-title {
    font-size: 15px;
    font-weight: 600;
    color: #1e293b;
  }

  .card-body {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .card-info {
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
