<script lang="ts">
  import { harvestStore, harvestStats } from '../stores/harvestStore';
  import { blockStore } from '../stores/blockStore';
  import { batchStore } from '../stores/batchStore';
  import { rulesService } from '../services/rules';
  import Button from '../components/common/Button.svelte';
  import TaskCard from '../components/harvest/TaskCard.svelte';
  import Drawer from '../components/common/Drawer.svelte';
  import type { HarvestTask, TaskStatus } from '../types';

  let tasks: HarvestTask[] = [];
  let blocks: { id: string; name: string }[] = [];
  let batches: { id: string; name: string }[] = [];
  let selectedTask: HarvestTask | null = null;
  let showDetail = false;
  let filterStatus: TaskStatus | 'all' = 'all';
  let viewMode: 'cards' | 'timeline' | 'matrix' = 'cards';

  $: filteredTasks = tasks.filter(task => {
    if (filterStatus === 'all') return true;
    return task.status === filterStatus;
  });

  $: timelineTasks = [...filteredTasks].sort((a, b) => {
    if (!a.scheduledTime || !b.scheduledTime) return 0;
    return new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime();
  });

  harvestStore.subscribe(value => {
    tasks = value;
  });

  blockStore.subscribe(value => {
    blocks = value.map(b => ({ id: b.id, name: b.name }));
  });

  batchStore.subscribe(value => {
    batches = value.map(b => ({ id: b.id, name: b.name }));
  });

  function handleViewDetail(task: HarvestTask) {
    selectedTask = task;
    showDetail = true;
  }

  function handleStatusChange(task: HarvestTask, newStatus: TaskStatus) {
    const checkResult = rulesService.canCloseTask(task);
    if (!checkResult.allowed) {
      alert(checkResult.reason);
      return;
    }
    harvestStore.update(task.id, { status: newStatus });
  }

  function getBlockName(blockId: string): string {
    const block = blocks.find(b => b.id === blockId);
    return block?.name || blockId;
  }

  function getBatchName(batchId: string): string {
    const batch = batches.find(b => b.id === batchId);
    return batch?.name || batchId;
  }

  function formatScheduledTime(time: string): string {
    if (!time) return '未安排';
    const date = new Date(time);
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      pending: '#f59e0b',
      in_progress: '#3b82f6',
      completed: '#22c55e',
      delayed: '#ef4444'
    };
    return colors[status] || '#94a3b8';
  }
</script>

<div class="harvest-page">
  <header class="page-header">
    <div class="header-left">
      <h1 class="page-title">安排采收窗口复核区</h1>
      <p class="page-subtitle">Harvest Window Review Area</p>
    </div>
    <div class="header-actions">
      <div class="view-toggle">
        <button class="view-btn" class:active={viewMode === 'cards'} on:click={() => viewMode = 'cards'}>
          卡片视图
        </button>
        <button class="view-btn" class:active={viewMode === 'timeline'} on:click={() => viewMode = 'timeline'}>
          时间线
        </button>
        <button class="view-btn" class:active={viewMode === 'matrix'} on:click={() => viewMode = 'matrix'}>
          矩阵视图
        </button>
      </div>
    </div>
  </header>

  <section class="stats-section">
    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-value">{tasks.length}</span>
        <span class="stat-label">总任务数</span>
      </div>
      <div class="stat-card pending">
        <span class="stat-value">{tasks.filter(t => t.status === 'pending').length}</span>
        <span class="stat-label">待采收</span>
      </div>
      <div class="stat-card progress">
        <span class="stat-value">{tasks.filter(t => t.status === 'in_progress').length}</span>
        <span class="stat-label">采收中</span>
      </div>
      <div class="stat-card completed">
        <span class="stat-value">{tasks.filter(t => t.status === 'completed').length}</span>
        <span class="stat-label">已完成</span>
      </div>
      <div class="stat-card delayed">
        <span class="stat-value">{tasks.filter(t => t.status === 'delayed').length}</span>
        <span class="stat-label">已延迟</span>
      </div>
    </div>
  </section>

  <section class="toolbar">
    <select class="filter-select" bind:value={filterStatus}>
      <option value="all">全部状态</option>
      <option value="pending">待采收</option>
      <option value="in_progress">采收中</option>
      <option value="completed">已完成</option>
      <option value="delayed">已延迟</option>
    </select>
  </section>

  <section class="tasks-section">
    {#if viewMode === 'cards'}
      <div class="tasks-grid">
        {#each filteredTasks as task (task.id)}
          <TaskCard {task} onClick={() => handleViewDetail(task)} />
        {:else}
          <div class="empty-state">
            <p>没有找到匹配的任务</p>
          </div>
        {/each}
      </div>
    {:else if viewMode === 'timeline'}
      <div class="timeline-container">
        <div class="timeline">
          {#each timelineTasks as task (task.id)}
            <div class="timeline-item">
              <div class="timeline-marker" style="background: {getStatusColor(task.status)}"></div>
              <div class="timeline-content">
                <div class="timeline-header">
                  <h3 class="timeline-title">{task.name}</h3>
                  <span class="timeline-status" style="background: {getStatusColor(task.status)}">{task.status}</span>
                </div>
                <div class="timeline-meta">
                  <span>📦 {task.gradeLabel}</span>
                  <span>👤 {task.responsible}</span>
                  <span>🕐 {formatScheduledTime(task.scheduledTime)}</span>
                </div>
                <div class="timeline-block">
                  <span class="block-label">区块:</span>
                  <span class="block-name">{getBlockName(task.blockId)}</span>
                </div>
              </div>
            </div>
          {/each}
        </div>
      </div>
    {:else if viewMode === 'matrix'}
      <div class="matrix-container">
        <div class="matrix-header">
          <div class="matrix-cell header-cell"></div>
          <div class="matrix-cell header-cell">待采收</div>
          <div class="matrix-cell header-cell">采收中</div>
          <div class="matrix-cell header-cell">已完成</div>
          <div class="matrix-cell header-cell">已延迟</div>
        </div>
        {#each blocks as block}
          <div class="matrix-row">
            <div class="matrix-cell row-header">{block.name}</div>
            <div class="matrix-cell">
              {#each tasks.filter(t => t.blockId === block.id && t.status === 'pending') as task}
                <div class="matrix-item" on:click={() => handleViewDetail(task)}>
                  {task.gradeLabel}
                </div>
              {/each}
            </div>
            <div class="matrix-cell">
              {#each tasks.filter(t => t.blockId === block.id && t.status === 'in_progress') as task}
                <div class="matrix-item" on:click={() => handleViewDetail(task)}>
                  {task.gradeLabel}
                </div>
              {/each}
            </div>
            <div class="matrix-cell">
              {#each tasks.filter(t => t.blockId === block.id && t.status === 'completed') as task}
                <div class="matrix-item completed" on:click={() => handleViewDetail(task)}>
                  {task.gradeLabel}
                </div>
              {/each}
            </div>
            <div class="matrix-cell">
              {#each tasks.filter(t => t.blockId === block.id && t.status === 'delayed') as task}
                <div class="matrix-item delayed" on:click={() => handleViewDetail(task)}>
                  {task.gradeLabel}
                </div>
              {/each}
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </section>
</div>

<Drawer bind:open={showDetail} title="采收任务详情" on:close={() => showDetail = false}>
  {#if selectedTask}
    <div class="detail-content">
      <div class="detail-section">
        <h3 class="detail-title">基本信息</h3>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">编号</span>
            <span class="detail-value">{selectedTask.id}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">名称</span>
            <span class="detail-value">{selectedTask.name}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态</span>
            <span class="detail-value status-{selectedTask.status}">{selectedTask.status}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">负责人</span>
            <span class="detail-value">{selectedTask.responsible}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">分级标签</span>
            <span class="detail-value grade">{selectedTask.gradeLabel}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">计划时间</span>
            <span class="detail-value">{formatScheduledTime(selectedTask.scheduledTime)}</span>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3 class="detail-title">关联信息</h3>
        <div class="detail-grid">
          <div class="detail-item full">
            <span class="detail-label">关联区块</span>
            <span class="detail-value">{getBlockName(selectedTask.blockId)}</span>
          </div>
          <div class="detail-item full">
            <span class="detail-label">关联批次</span>
            <span class="detail-value">{getBatchName(selectedTask.batchId)}</span>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3 class="detail-title">操作</h3>
        <div class="action-buttons">
          <Button variant="success" on:click={() => selectedTask && handleStatusChange(selectedTask, 'completed')}>
            标记完成
          </Button>
          <Button variant="warning" on:click={() => selectedTask && handleStatusChange(selectedTask, 'delayed')}>
            标记延迟
          </Button>
          <Button variant="secondary" on:click={() => showDetail = false}>
            关闭
          </Button>
        </div>
      </div>

      {#if selectedTask.remark}
        <div class="detail-section">
          <h3 class="detail-title">备注</h3>
          <p class="remark-text">{selectedTask.remark}</p>
        </div>
      {/if}
    </div>
  {/if}
</Drawer>

<style>
  .harvest-page {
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

  .view-toggle {
    display: flex;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
  }

  .view-btn {
    padding: 8px 16px;
    border: none;
    background: white;
    cursor: pointer;
    font-size: 14px;
    color: #64748b;
  }

  .view-btn.active {
    background: #3b82f6;
    color: white;
  }

  .stats-section {
    margin-bottom: 20px;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 16px;
  }

  .stat-card {
    background: white;
    border-radius: 12px;
    padding: 16px;
    text-align: center;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .stat-value {
    font-size: 28px;
    font-weight: 700;
    color: #1e293b;
  }

  .stat-label {
    font-size: 12px;
    color: #64748b;
  }

  .stat-card.pending .stat-value { color: #f59e0b; }
  .stat-card.progress .stat-value { color: #3b82f6; }
  .stat-card.completed .stat-value { color: #22c55e; }
  .stat-card.delayed .stat-value { color: #ef4444; }

  .toolbar {
    margin-bottom: 20px;
  }

  .filter-select {
    padding: 8px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 14px;
    background: white;
  }

  .tasks-section {
    background: white;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .tasks-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
  }

  .timeline-container {
    padding: 0 20px;
  }

  .timeline {
    position: relative;
    padding-left: 30px;
  }

  .timeline::before {
    content: '';
    position: absolute;
    left: 8px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: #e2e8f0;
  }

  .timeline-item {
    position: relative;
    padding-bottom: 24px;
  }

  .timeline-marker {
    position: absolute;
    left: -26px;
    top: 4px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid white;
    box-shadow: 0 0 0 2px currentColor;
  }

  .timeline-content {
    background: #f8fafc;
    border-radius: 8px;
    padding: 16px;
  }

  .timeline-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .timeline-title {
    font-size: 14px;
    font-weight: 600;
    color: #1e293b;
  }

  .timeline-status {
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 11px;
    color: white;
  }

  .timeline-meta {
    display: flex;
    gap: 16px;
    font-size: 12px;
    color: #64748b;
    margin-bottom: 8px;
  }

  .timeline-block {
    display: flex;
    gap: 6px;
    font-size: 12px;
  }

  .block-label {
    color: #94a3b8;
  }

  .block-name {
    color: #475569;
    font-weight: 500;
  }

  .matrix-container {
    overflow-x: auto;
  }

  .matrix-header,
  .matrix-row {
    display: flex;
    gap: 8px;
  }

  .matrix-cell {
    flex: 1;
    min-width: 120px;
    padding: 12px;
    background: #f8fafc;
    border-radius: 6px;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .header-cell {
    font-size: 12px;
    font-weight: 600;
    color: #64748b;
    background: white;
  }

  .row-header {
    min-width: 100px;
    font-size: 12px;
    font-weight: 500;
    color: #475569;
    background: #f1f5f9;
  }

  .matrix-item {
    padding: 4px 8px;
    background: #dbeafe;
    color: #1e40af;
    border-radius: 4px;
    font-size: 11px;
    cursor: pointer;
  }

  .matrix-item.completed {
    background: #dcfce7;
    color: #166534;
  }

  .matrix-item.delayed {
    background: #fee2e2;
    color: #991b1b;
  }

  .empty-state {
    grid-column: 1 / -1;
    padding: 48px;
    text-align: center;
    color: #94a3b8;
  }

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

  .detail-item.full {
    grid-column: 1 / -1;
  }

  .detail-label {
    font-size: 12px;
    color: #94a3b8;
  }

  .detail-value {
    font-size: 14px;
    color: #1e293b;
  }

  .detail-value.grade {
    background: #dbeafe;
    color: #1e40af;
    padding: 2px 8px;
    border-radius: 4px;
    font-weight: 500;
    display: inline-block;
    width: fit-content;
  }

  .action-buttons {
    display: flex;
    gap: 12px;
  }

  .remark-text {
    font-size: 14px;
    color: #64748b;
    margin: 0;
  }
</style>
