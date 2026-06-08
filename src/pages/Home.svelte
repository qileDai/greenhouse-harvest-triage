<script lang="ts">
  import { onMount } from 'svelte';
  import { blockStore, blockStats } from '../stores/blockStore';
  import { batchStore, batchStats } from '../stores/batchStore';
  import { readingStore, readingStats } from '../stores/readingStore';
  import { harvestStore, harvestStats } from '../stores/harvestStore';
  import { anomalyStore, anomalyStats } from '../stores/anomalyStore';
  import { rulesService } from '../services/rules';
  import StatCard from '../components/common/StatCard.svelte';
  import BlockCard from '../components/block/BlockCard.svelte';
  import type { GreenhouseBlock } from '../types';

  let blocks: GreenhouseBlock[] = [];
  let stats = {
    totalBlocks: 0,
    activeBlocks: 0,
    totalBatches: 0,
    readyBatches: 0,
    pendingTasks: 0,
    completedTasks: 0,
    delayedTasks: 0,
    openAnomalies: 0,
    resolvedAnomalies: 0,
    gradeARatio: 0,
    harvestOnTimeRate: 0,
    environmentStabilityScore: 0
  };

  let filterStatus = 'all';
  let searchQuery = '';

  $: filteredBlocks = blocks.filter(block => {
    const matchesStatus = filterStatus === 'all' || block.status === filterStatus;
    const matchesSearch = searchQuery === '' ||
      block.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      block.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  onMount(() => {
    stats = rulesService.getStatistics();
  });

  blockStore.subscribe(value => {
    blocks = value;
  });

  function handleBlockClick(block: GreenhouseBlock) {
    alert(`查看区块详情: ${block.name}`);
  }
</script>

<div class="home-page">
  <header class="page-header">
    <h1 class="page-title">温室区块总览</h1>
    <p class="page-subtitle">Greenhouse Block Overview</p>
  </header>

  <section class="stats-section">
    <div class="stats-grid">
      <StatCard label="温室区块" value={stats.totalBlocks} />
      <StatCard label="运行中" value={stats.activeBlocks} variant="success" />
      <StatCard label="待采收批次" value={stats.readyBatches} variant="info" />
      <StatCard label="待处理任务" value={stats.pendingTasks} variant="warning" />
      <StatCard label="采收准时率" value="{stats.harvestOnTimeRate}%" variant={stats.harvestOnTimeRate >= 80 ? 'success' : 'danger'} />
      <StatCard label="一级品占比" value="{stats.gradeARatio}%" variant={stats.gradeARatio >= 60 ? 'success' : 'warning'} />
      <StatCard label="环境稳定分" value={stats.environmentStabilityScore} variant={stats.environmentStabilityScore >= 70 ? 'success' : 'warning'} />
      <StatCard label="待处理异常" value={stats.openAnomalies} variant={stats.openAnomalies > 0 ? 'danger' : 'default'} />
    </div>
  </section>

  <section class="blocks-section">
    <div class="section-header">
      <h2 class="section-title">区块列表</h2>
      <div class="section-actions">
        <input
          type="text"
          class="search-input"
          placeholder="搜索区块..."
          bind:value={searchQuery}
        />
        <select class="filter-select" bind:value={filterStatus}>
          <option value="all">全部状态</option>
          <option value="active">运行中</option>
          <option value="inactive">已停用</option>
          <option value="maintenance">维护中</option>
        </select>
      </div>
    </div>

    <div class="blocks-grid">
      {#each filteredBlocks as block (block.id)}
        <BlockCard {block} onClick={() => handleBlockClick(block)} />
      {:else}
        <div class="empty-state">
          <p>没有找到匹配的区块</p>
        </div>
      {/each}
    </div>
  </section>
</div>

<style>
  .home-page {
    max-width: 1400px;
    margin: 0 auto;
  }

  .page-header {
    margin-bottom: 24px;
  }

  .page-title {
    font-size: 24px;
    font-weight: 700;
    color: #1e293b;
    margin-bottom: 4px;
  }

  .page-subtitle {
    font-size: 14px;
    color: #64748b;
  }

  .stats-section {
    margin-bottom: 32px;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 16px;
  }

  .blocks-section {
    background: white;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .section-title {
    font-size: 18px;
    font-weight: 600;
    color: #1e293b;
  }

  .section-actions {
    display: flex;
    gap: 12px;
  }

  .search-input {
    padding: 8px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 14px;
    width: 200px;
  }

  .search-input:focus {
    outline: none;
    border-color: #3b82f6;
  }

  .filter-select {
    padding: 8px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 14px;
    background: white;
  }

  .blocks-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
  }

  .empty-state {
    grid-column: 1 / -1;
    padding: 48px;
    text-align: center;
    color: #94a3b8;
  }
</style>
