<script lang="ts">
  import { onMount } from 'svelte';
  import { readingStore, readingStats } from '../stores/readingStore';
  import { rulesService } from '../services/rules';
  import Button from '../components/common/Button.svelte';
  import ReadingCard from '../components/reading/ReadingCard.svelte';
  import ReadingForm from '../components/reading/ReadingForm.svelte';
  import Drawer from '../components/common/Drawer.svelte';
  import type { EnvironmentReading, ReadingStatus } from '../types';

  let readings: EnvironmentReading[] = [];
  let selectedReading: EnvironmentReading | null = null;
  let showForm = false;
  let showDetail = false;
  let editMode = false;
  let viewMode: 'grid' | 'table' = 'grid';
  let filterStatus: ReadingStatus | 'all' = 'all';
  let searchQuery = '';
  let selectedIds: string[] = [];
  let draggedReading: EnvironmentReading | null = null;

  $: filteredReadings = readings.filter(reading => {
    const matchesStatus = filterStatus === 'all' || reading.status === filterStatus;
    const matchesSearch = searchQuery === '' ||
      reading.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reading.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  readingStore.subscribe(value => {
    readings = value;
  });

  function handleAdd() {
    selectedReading = null;
    editMode = false;
    showForm = true;
  }

  function handleEdit(reading: EnvironmentReading) {
    selectedReading = reading;
    editMode = true;
    showForm = true;
  }

  function handleViewDetail(reading: EnvironmentReading) {
    selectedReading = reading;
    showDetail = true;
  }

  function handleSave(reading: EnvironmentReading) {
    if (editMode) {
      readingStore.update(reading.id, reading);
    } else {
      readingStore.add(reading);
    }
    showForm = false;
  }

  function handleBatchStatusChange(status: ReadingStatus) {
    if (selectedIds.length === 0) return;
    readingStore.batchUpdateStatus(selectedIds, status);
    selectedIds = [];
  }

  function toggleSelect(id: string) {
    if (selectedIds.includes(id)) {
      selectedIds = selectedIds.filter(i => i !== id);
    } else {
      selectedIds = [...selectedIds, id];
    }
  }

  function selectAll() {
    if (selectedIds.length === filteredReadings.length) {
      selectedIds = [];
    } else {
      selectedIds = filteredReadings.map(r => r.id);
    }
  }

  function handleDragStart(reading: EnvironmentReading) {
    draggedReading = reading;
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
  }

  function handleDrop(target: EnvironmentReading) {
    if (!draggedReading || draggedReading.id === target.id) return;

    const readingsCopy = [...readings];
    const dragIndex = readingsCopy.findIndex(r => r.id === draggedReading!.id);
    const targetIndex = readingsCopy.findIndex(r => r.id === target.id);

    readingsCopy.splice(dragIndex, 1);
    readingsCopy.splice(targetIndex, 0, draggedReading);

    readingStore.reorder(readingsCopy);
    draggedReading = null;
  }
</script>

<div class="readings-page">
  <header class="page-header">
    <div class="header-left">
      <h1 class="page-title">记录环境读数工作区</h1>
      <p class="page-subtitle">Environment Reading Workspace</p>
    </div>
    <div class="header-actions">
      <Button variant="primary" on:click={handleAdd}>+ 新增记录</Button>
    </div>
  </header>

  <section class="stats-section">
    <div class="stats-row">
      <div class="stat">
        <span class="stat-value">{readings.length}</span>
        <span class="stat-label">总计</span>
      </div>
      <div class="stat success">
        <span class="stat-value">{readings.filter(r => r.status === 'normal').length}</span>
        <span class="stat-label">正常</span>
      </div>
      <div class="stat warning">
        <span class="stat-value">{readings.filter(r => r.status === 'warning').length}</span>
        <span class="stat-label">警告</span>
      </div>
      <div class="stat danger">
        <span class="stat-value">{readings.filter(r => r.status === 'critical').length}</span>
        <span class="stat-label">严重</span>
      </div>
    </div>
  </section>

  <section class="toolbar">
    <div class="toolbar-left">
      <input
        type="text"
        class="search-input"
        placeholder="搜索..."
        bind:value={searchQuery}
      />
      <select class="filter-select" bind:value={filterStatus}>
        <option value="all">全部状态</option>
        <option value="normal">正常</option>
        <option value="warning">警告</option>
        <option value="critical">严重</option>
        <option value="resolved">已解决</option>
      </select>
      <div class="view-toggle">
        <button class="view-btn" class:active={viewMode === 'grid'} on:click={() => viewMode = 'grid'}>
          ▦
        </button>
        <button class="view-btn" class:active={viewMode === 'table'} on:click={() => viewMode = 'table'}>
          ☰
        </button>
      </div>
    </div>
    <div class="toolbar-right">
      <span class="selected-count">已选择 {selectedIds.length} 项</span>
      <Button variant="secondary" size="sm" on:click={() => handleBatchStatusChange('normal')}>
        批量正常
      </Button>
      <Button variant="secondary" size="sm" on:click={() => handleBatchStatusChange('resolved')}>
        批量解决
      </Button>
    </div>
  </section>

  <section class="readings-section">
    {#if viewMode === 'grid'}
      <div class="readings-grid">
        {#each filteredReadings as reading (reading.id)}
          <div
            class="reading-item"
            draggable="true"
            role="listitem"
            on:dragstart={() => handleDragStart(reading)}
            on:dragover={handleDragOver}
            on:drop={() => handleDrop(reading)}
          >
            <div class="select-checkbox">
              <input
                type="checkbox"
                checked={selectedIds.includes(reading.id)}
                on:change={() => toggleSelect(reading.id)}
              />
            </div>
            <ReadingCard {reading} onClick={() => handleViewDetail(reading)} />
          </div>
        {:else}
          <div class="empty-state">
            <p>没有找到匹配的记录</p>
          </div>
        {/each}
      </div>
    {:else}
      <div class="readings-table">
        <table>
          <thead>
            <tr>
              <th><input type="checkbox" on:change={selectAll} /></th>
              <th>编号</th>
              <th>名称</th>
              <th>温度</th>
              <th>湿度</th>
              <th>状态</th>
              <th>负责人</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {#each filteredReadings as reading (reading.id)}
              <tr>
                <td><input type="checkbox" checked={selectedIds.includes(reading.id)} on:change={() => toggleSelect(reading.id)} /></td>
                <td>{reading.id}</td>
                <td>{reading.name}</td>
                <td style="color: {reading.temperature > 30 ? '#ef4444' : 'inherit'}">{reading.temperature}°C</td>
                <td style="color: {reading.humidity > 85 ? '#ef4444' : 'inherit'}">{reading.humidity}%</td>
                <td>
                  <span class="status-badge status-{reading.status}">{reading.status}</span>
                </td>
                <td>{reading.responsible}</td>
                <td>
                  <Button variant="secondary" size="sm" on:click={() => handleEdit(reading)}>编辑</Button>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </section>
</div>

<Drawer bind:open={showForm} title={editMode ? '编辑环境记录' : '新增环境记录'} on:close={() => showForm = false}>
  <ReadingForm reading={selectedReading} onSave={handleSave} onCancel={() => showForm = false} />
</Drawer>

<Drawer bind:open={showDetail} title="环境读数详情" on:close={() => showDetail = false}>
  {#if selectedReading}
    <div class="detail-content">
      <div class="detail-section">
        <h3 class="detail-title">基本信息</h3>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">编号</span>
            <span class="detail-value">{selectedReading.id}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">名称</span>
            <span class="detail-value">{selectedReading.name}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态</span>
            <span class="detail-value status-{selectedReading.status}">{selectedReading.status}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">负责人</span>
            <span class="detail-value">{selectedReading.responsible}</span>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3 class="detail-title">环境指标</h3>
        <div class="metrics-row">
          <div class="metric-box" class:alert={selectedReading.temperature > 30}>
            <span class="metric-icon">🌡️</span>
            <span class="metric-value">{selectedReading.temperature}°C</span>
            <span class="metric-label">温度</span>
          </div>
          <div class="metric-box" class:alert={selectedReading.humidity > 85}>
            <span class="metric-icon">💧</span>
            <span class="metric-value">{selectedReading.humidity}%</span>
            <span class="metric-label">湿度</span>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3 class="detail-title">处理建议</h3>
        <div class="advice-content">
          {#if selectedReading.temperature > 30}
            <p class="advice warning">⚠️ 温度超过阈值，建议开启通风设备降温</p>
          {/if}
          {#if selectedReading.humidity > 85}
            <p class="advice warning">⚠️ 湿度超过阈值，建议开启除湿设备</p>
          {/if}
          {#if selectedReading.temperature <= 30 && selectedReading.humidity <= 85}
            <p class="advice success">✓ 环境指标正常，无需特殊处理</p>
          {/if}
        </div>
      </div>

      {#if selectedReading.remark}
        <div class="detail-section">
          <h3 class="detail-title">备注</h3>
          <p class="remark-text">{selectedReading.remark}</p>
        </div>
      {/if}
    </div>
  {/if}
</Drawer>

<style>
  .readings-page {
    max-width: 1400px;
    margin: 0 auto;
  }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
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
    background: white;
    border-radius: 12px;
    padding: 16px 24px;
    margin-bottom: 20px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .stats-row {
    display: flex;
    gap: 32px;
  }

  .stat {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .stat-value {
    font-size: 24px;
    font-weight: 700;
    color: #1e293b;
  }

  .stat-label {
    font-size: 12px;
    color: #64748b;
  }

  .stat.success .stat-value { color: #22c55e; }
  .stat.warning .stat-value { color: #f59e0b; }
  .stat.danger .stat-value { color: #ef4444; }

  .toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding: 12px 16px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .toolbar-left,
  .toolbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .search-input {
    padding: 8px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 14px;
    width: 200px;
  }

  .filter-select {
    padding: 8px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 14px;
    background: white;
  }

  .view-toggle {
    display: flex;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    overflow: hidden;
  }

  .view-btn {
    padding: 8px 12px;
    border: none;
    background: white;
    cursor: pointer;
    font-size: 14px;
  }

  .view-btn.active {
    background: #3b82f6;
    color: white;
  }

  .selected-count {
    font-size: 13px;
    color: #64748b;
  }

  .readings-section {
    background: white;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .readings-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
  }

  .reading-item {
    position: relative;
  }

  .select-checkbox {
    position: absolute;
    top: 8px;
    left: 8px;
    z-index: 10;
  }

  .empty-state {
    grid-column: 1 / -1;
    padding: 48px;
    text-align: center;
    color: #94a3b8;
  }

  .readings-table {
    overflow-x: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  th, td {
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid #e2e8f0;
  }

  th {
    font-size: 12px;
    font-weight: 600;
    color: #64748b;
    background: #f8fafc;
  }

  td {
    font-size: 14px;
    color: #475569;
  }

  .status-badge {
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 500;
  }

  .status-normal { background: #dcfce7; color: #166534; }
  .status-warning { background: #fef3c7; color: #92400e; }
  .status-critical { background: #fee2e2; color: #991b1b; }
  .status-resolved { background: #dbeafe; color: #1e40af; }

  .detail-content {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .detail-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .detail-title {
    font-size: 14px;
    font-weight: 600;
    color: #374151;
    padding-bottom: 8px;
    border-bottom: 1px solid #e2e8f0;
  }

  .detail-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .detail-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .detail-label {
    font-size: 12px;
    color: #94a3b8;
  }

  .detail-value {
    font-size: 14px;
    color: #1e293b;
  }

  .metrics-row {
    display: flex;
    gap: 16px;
  }

  .metric-box {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px;
    background: #f8fafc;
    border-radius: 12px;
    border: 2px solid transparent;
  }

  .metric-box.alert {
    background: #fef3c7;
    border-color: #f59e0b;
  }

  .metric-icon {
    font-size: 24px;
    margin-bottom: 8px;
  }

  .metric-value {
    font-size: 28px;
    font-weight: 700;
    color: #1e293b;
  }

  .metric-label {
    font-size: 12px;
    color: #64748b;
  }

  .advice-content {
    padding: 16px;
    background: #f8fafc;
    border-radius: 8px;
  }

  .advice {
    font-size: 14px;
    margin: 0;
  }

  .advice.warning {
    color: #92400e;
  }

  .advice.success {
    color: #166534;
  }

  .remark-text {
    font-size: 14px;
    color: #64748b;
    margin: 0;
  }
</style>
