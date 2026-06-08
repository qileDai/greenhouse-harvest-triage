<script lang="ts">
  import { anomalyStore, anomaliesBySeverity, anomalyStats } from '../stores/anomalyStore';
  import { rulesService } from '../services/rules';
  import Button from '../components/common/Button.svelte';
  import Badge from '../components/common/Badge.svelte';
  import AnomalyCard from '../components/anomaly/AnomalyCard.svelte';
  import Drawer from '../components/common/Drawer.svelte';
  import type { AnomalyRecord, AnomalyStatus, Severity } from '../types';

  let anomalies: AnomalyRecord[] = [];
  let bySeverity: Record<Severity, AnomalyRecord[]> = { low: [], medium: [], high: [], critical: [] };
  let selectedAnomaly: AnomalyRecord | null = null;
  let showDetail = false;
  let filterSeverity: Severity | 'all' = 'all';
  let filterType: string = 'all';
  let groupBy: 'severity' | 'type' | 'none' = 'severity';

  $: filteredAnomalies = anomalies.filter(a => {
    const matchesSeverity = filterSeverity === 'all' || a.severity === filterSeverity;
    const matchesType = filterType === 'all' || a.type === filterType;
    return matchesSeverity && matchesType;
  });

  $: groupedAnomalies = groupBy === 'none' ? { '全部': filteredAnomalies } :
    groupBy === 'severity' ? {
      '严重': bySeverity.critical,
      '高': bySeverity.high.filter(a => filterType === 'all' || a.type === filterType),
      '中': bySeverity.medium.filter(a => filterType === 'all' || a.type === filterType),
      '低': bySeverity.low.filter(a => filterType === 'all' || a.type === filterType)
    } : { '全部': filteredAnomalies };

  anomalyStore.subscribe(value => {
    anomalies = value;
  });

  anomaliesBySeverity.subscribe(value => {
    bySeverity = value;
  });

  function handleViewDetail(anomaly: AnomalyRecord) {
    selectedAnomaly = anomaly;
    showDetail = true;
  }

  function handleCloseAnomaly(anomaly: AnomalyRecord) {
    const checkResult = rulesService.canCloseAnomaly(anomaly);
    if (!checkResult.allowed) {
      alert(checkResult.reason);
      return;
    }
    anomalyStore.update(anomaly.id, { status: 'closed' });
  }

  function handleResolveAnomaly(anomaly: AnomalyRecord) {
    anomalyStore.update(anomaly.id, { status: 'resolved' });
  }

  function handleInvestigateAnomaly(anomaly: AnomalyRecord) {
    anomalyStore.update(anomaly.id, { status: 'investigating' });
  }

  const typeMap: Record<string, string> = {
    temperature: '温度异常',
    humidity: '湿度异常',
    delay: '采收延迟',
    mixing: '等级混装'
  };

  const severityOrder: Severity[] = ['critical', 'high', 'medium', 'low'];
</script>

<div class="anomalies-page">
  <header class="page-header">
    <div class="header-left">
      <h1 class="page-title">温湿度越界异常队列</h1>
      <p class="page-subtitle">Temperature & Humidity Anomaly Queue</p>
    </div>
  </header>

  <section class="stats-section">
    <div class="stats-grid">
      <div class="stat-card critical">
        <span class="stat-value">{anomalies.filter(a => a.severity === 'critical').length}</span>
        <span class="stat-label">严重</span>
      </div>
      <div class="stat-card high">
        <span class="stat-value">{anomalies.filter(a => a.severity === 'high').length}</span>
        <span class="stat-label">高</span>
      </div>
      <div class="stat-card medium">
        <span class="stat-value">{anomalies.filter(a => a.severity === 'medium').length}</span>
        <span class="stat-label">中</span>
      </div>
      <div class="stat-card low">
        <span class="stat-value">{anomalies.filter(a => a.severity === 'low').length}</span>
        <span class="stat-label">低</span>
      </div>
      <div class="stat-card open">
        <span class="stat-value">{anomalies.filter(a => a.status === 'open').length}</span>
        <span class="stat-label">待处理</span>
      </div>
      <div class="stat-card resolved">
        <span class="stat-value">{anomalies.filter(a => a.status === 'resolved' || a.status === 'closed').length}</span>
        <span class="stat-label">已关闭</span>
      </div>
    </div>
  </section>

  <section class="toolbar">
    <div class="toolbar-left">
      <select class="filter-select" bind:value={filterSeverity}>
        <option value="all">全部严重程度</option>
        <option value="critical">严重</option>
        <option value="high">高</option>
        <option value="medium">中</option>
        <option value="low">低</option>
      </select>
      <select class="filter-select" bind:value={filterType}>
        <option value="all">全部类型</option>
        <option value="temperature">温度异常</option>
        <option value="humidity">湿度异常</option>
        <option value="delay">采收延迟</option>
        <option value="mixing">等级混装</option>
      </select>
      <select class="filter-select" bind:value={groupBy}>
        <option value="severity">按严重程度分组</option>
        <option value="none">不分组</option>
      </select>
    </div>
  </section>

  <section class="anomalies-section">
    {#if groupBy === 'severity'}
      {#each severityOrder as severity}
        {@const items = bySeverity[severity].filter(a => filterType === 'all' || a.type === filterType)}
        {#if items.length > 0}
          <div class="anomaly-group">
            <h3 class="group-title severity-{severity}">
              <span class="severity-dot" style="background: {
                severity === 'critical' ? '#dc2626' :
                severity === 'high' ? '#ef4444' :
                severity === 'medium' ? '#f59e0b' : '#22c55e'
              }"></span>
              {severity === 'critical' ? '严重' : severity === 'high' ? '高' : severity === 'medium' ? '中' : '低'}
              <Badge value={items.length} variant="default" size="sm" />
            </h3>
            <div class="anomalies-grid">
              {#each items as anomaly (anomaly.id)}
                <AnomalyCard {anomaly} onClick={() => handleViewDetail(anomaly)} />
              {/each}
            </div>
          </div>
        {/if}
      {/each}
    {:else}
      <div class="anomalies-grid">
        {#each filteredAnomalies as anomaly (anomaly.id)}
          <AnomalyCard {anomaly} onClick={() => handleViewDetail(anomaly)} />
        {:else}
          <div class="empty-state">
            <p>没有找到匹配的异常记录</p>
          </div>
        {/each}
      </div>
    {/if}
  </section>
</div>

<Drawer bind:open={showDetail} title="异常详情" on:close={() => showDetail = false}>
  {#if selectedAnomaly}
    <div class="detail-content">
      <div class="detail-section">
        <h3 class="detail-title">基本信息</h3>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">编号</span>
            <span class="detail-value">{selectedAnomaly.id}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">名称</span>
            <span class="detail-value">{selectedAnomaly.name}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态</span>
            <span class="detail-value status-{selectedAnomaly.status}">{selectedAnomaly.status}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">严重程度</span>
            <span class="detail-value severity-{selectedAnomaly.severity}">{selectedAnomaly.severity}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">类型</span>
            <span class="detail-value">{typeMap[selectedAnomaly.type] || selectedAnomaly.type}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">负责人</span>
            <span class="detail-value">{selectedAnomaly.responsible}</span>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3 class="detail-title">业务规则检查</h3>
        <div class="rule-check">
          {#if selectedAnomaly.severity === 'critical' && selectedAnomaly.status === 'open'}
            <div class="rule-alert">
              <span class="rule-icon">⚠️</span>
              <span class="rule-text">严重异常禁止直接归档，必须先解决所有关联事件</span>
            </div>
          {:else}
            <div class="rule-ok">
              <span class="rule-icon">✓</span>
              <span class="rule-text">允许关闭</span>
            </div>
          {/if}
        </div>
      </div>

      <div class="detail-section">
        <h3 class="detail-title">操作</h3>
        <div class="action-buttons">
          {#if selectedAnomaly.status === 'open'}
            <Button variant="warning" on:click={() => selectedAnomaly && handleInvestigateAnomaly(selectedAnomaly)}>
              开始调查
            </Button>
          {/if}
          {#if selectedAnomaly.status === 'investigating' || selectedAnomaly.status === 'open'}
            <Button variant="success" on:click={() => selectedAnomaly && handleResolveAnomaly(selectedAnomaly)}>
              标记解决
            </Button>
          {/if}
          <Button
            variant="secondary"
            on:click={() => selectedAnomaly && handleCloseAnomaly(selectedAnomaly)}
          >
            关闭异常
          </Button>
        </div>
      </div>

      {#if selectedAnomaly.remark}
        <div class="detail-section">
          <h3 class="detail-title">备注</h3>
          <p class="remark-text">{selectedAnomaly.remark}</p>
        </div>
      {/if}
    </div>
  {/if}
</Drawer>

<style>
  .anomalies-page {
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
    margin-bottom: 20px;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 12px;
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

  .stat-card.critical .stat-value { color: #dc2626; }
  .stat-card.high .stat-value { color: #ef4444; }
  .stat-card.medium .stat-value { color: #f59e0b; }
  .stat-card.low .stat-value { color: #22c55e; }
  .stat-card.open .stat-value { color: #ef4444; }
  .stat-card.resolved .stat-value { color: #22c55e; }

  .toolbar {
    display: flex;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .toolbar-left {
    display: flex;
    gap: 12px;
  }

  .filter-select {
    padding: 8px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 14px;
    background: white;
  }

  .anomalies-section {
    background: white;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .anomaly-group {
    margin-bottom: 24px;
  }

  .anomaly-group:last-child {
    margin-bottom: 0;
  }

  .group-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 16px;
    padding-bottom: 8px;
    border-bottom: 1px solid #e2e8f0;
  }

  .severity-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }

  .anomalies-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 16px;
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

  .detail-label {
    font-size: 12px;
    color: #94a3b8;
  }

  .detail-value {
    font-size: 14px;
    color: #1e293b;
  }

  .detail-value.severity-critical { color: #dc2626; font-weight: 600; }
  .detail-value.severity-high { color: #ef4444; font-weight: 600; }
  .detail-value.severity-medium { color: #f59e0b; font-weight: 600; }
  .detail-value.severity-low { color: #22c55e; font-weight: 600; }

  .rule-check {
    padding: 12px;
    border-radius: 8px;
  }

  .rule-alert {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px;
    background: #fef3c7;
    border-radius: 6px;
  }

  .rule-ok {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px;
    background: #dcfce7;
    border-radius: 6px;
  }

  .rule-icon {
    font-size: 16px;
  }

  .rule-text {
    font-size: 14px;
    color: #374151;
  }

  .action-buttons {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
  }

  .remark-text {
    font-size: 14px;
    color: #64748b;
    margin: 0;
  }
</style>
