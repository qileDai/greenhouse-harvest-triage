<script lang="ts">
  import { onMount } from 'svelte';
  import { rulesService } from '../services/rules';
  import { gradeStore, gradeStats } from '../stores/gradeStore';
  import { harvestStore, harvestStats } from '../stores/harvestStore';
  import { anomalyStore, anomalyStats } from '../stores/anomalyStore';
  import { batchStore } from '../stores/batchStore';
  import StatCard from '../components/common/StatCard.svelte';
  import Badge from '../components/common/Badge.svelte';
  import type { Statistics } from '../types';

  let stats: Statistics = rulesService.getStatistics();
  let grades: ReturnType<typeof gradeStats> = { total: 0, pending: 0, graded: 0, shipped: 0, gradeA: 0, gradeB: 0, gradeC: 0, reject: 0 };
  let harvests: ReturnType<typeof harvestStats> = { total: 0, pending: 0, in_progress: 0, completed: 0, delayed: 0 };
  let anomalies: ReturnType<typeof anomalyStats> = { total: 0, open: 0, investigating: 0, resolved: 0, closed: 0, critical: 0, high: 0 };
  let batches: { id: string; name: string; substrateMoisture: number }[] = [];

  onMount(() => {
    refreshStats();
  });

  function refreshStats() {
    stats = rulesService.getStatistics();
    gradeStats.subscribe(v => grades = v)();
    harvestStats.subscribe(v => harvests = v)();
    anomalyStats.subscribe(v => anomalies = v)();
    batchStore.subscribe(v => batches = v)();
  }

  $: stabilityBreakdown = stats.stabilityBreakdown;
  $: gradeRanking = getGradeRanking();
  $: anomalyFunnel = getAnomalyFunnel();

  function getGradeRanking() {
    const gradeA = batches.filter(b => {
      const grade = grades;
      return grade.gradeA > 0;
    }).length;
    return [
      { label: 'A级品', value: grades.gradeA, color: '#22c55e' },
      { label: 'B级品', value: grades.gradeB, color: '#3b82f6' },
      { label: 'C级品', value: grades.gradeC, color: '#f59e0b' },
      { label: '不合格', value: grades.reject, color: '#ef4444' }
    ];
  }

  function getAnomalyFunnel() {
    const total = anomalies.total;
    const open = anomalies.open;
    const investigating = anomalies.investigating;
    const resolved = anomalies.resolved;
    const closed = anomalies.closed;

    return [
      { label: '触发', value: total, color: '#ef4444' },
      { label: '处理中', value: investigating, color: '#f59e0b' },
      { label: '待关闭', value: open, color: '#3b82f6' },
      { label: '已解决', value: resolved, color: '#22c55e' },
      { label: '已关闭', value: closed, color: '#94a3b8' }
    ];
  }
</script>

<div class="statistics-page">
  <header class="page-header">
    <div class="header-left">
      <h1 class="page-title">一级品占比统计页</h1>
      <p class="page-subtitle">Grade A Ratio Statistics</p>
    </div>
    <button class="refresh-btn" on:click={refreshStats}>刷新数据</button>
  </header>

  <section class="trend-section">
    <h2 class="section-title">关键指标趋势</h2>
    <div class="trend-grid">
      <div class="trend-card primary">
        <div class="trend-icon">🏆</div>
        <div class="trend-content">
          <span class="trend-value">{stats.gradeARatio}%</span>
          <span class="trend-label">一级品占比</span>
        </div>
      </div>
      <div class="trend-card success">
        <div class="trend-icon">📦</div>
        <div class="trend-content">
          <span class="trend-value">{stats.harvestOnTimeRate}%</span>
          <span class="trend-label">采收准时率</span>
        </div>
      </div>
      <div class="trend-card info">
        <div class="trend-icon">🌡️</div>
        <div class="trend-content">
          <span class="trend-value">{stats.environmentStabilityScore}</span>
          <span class="trend-label">环境稳定分</span>
        </div>
      </div>
      <div class="trend-card warning">
        <div class="trend-icon">⚠️</div>
        <div class="trend-content">
          <span class="trend-value">{stats.openAnomalies}</span>
          <span class="trend-label">待处理异常</span>
        </div>
      </div>
    </div>
  </section>

  <div class="dashboard-grid">
    <section class="stability-section">
      <h2 class="section-title">环境稳定分来源拆解</h2>
      <div class="stability-content">
        <div class="stability-score">
          <span class="score-value">{stats.environmentStabilityScore}</span>
          <span class="score-label">总分</span>
        </div>
        <div class="stability-breakdown">
          <div class="breakdown-item">
            <div class="breakdown-header">
              <span class="breakdown-label">正常读数</span>
              <span class="breakdown-value">{stabilityBreakdown.normal}%</span>
            </div>
            <div class="breakdown-bar">
              <div class="bar-fill normal" style="width: {stabilityBreakdown.normal}%"></div>
            </div>
            <span class="breakdown-desc">权重: 40%</span>
          </div>
          <div class="breakdown-item">
            <div class="breakdown-header">
              <span class="breakdown-label">异常读数</span>
              <span class="breakdown-value">{stabilityBreakdown.abnormal}%</span>
            </div>
            <div class="breakdown-bar">
              <div class="bar-fill abnormal" style="width: {stabilityBreakdown.abnormal}%"></div>
            </div>
            <span class="breakdown-desc">权重: 25%</span>
          </div>
          <div class="breakdown-item">
            <div class="breakdown-header">
              <span class="breakdown-label">超时异常</span>
              <span class="breakdown-value">{stabilityBreakdown.timeout}%</span>
            </div>
            <div class="breakdown-bar">
              <div class="bar-fill timeout" style="width: {stabilityBreakdown.timeout}%"></div>
            </div>
            <span class="breakdown-desc">权重: 20%</span>
          </div>
          <div class="breakdown-item">
            <div class="breakdown-header">
              <span class="breakdown-label">人工调整</span>
              <span class="breakdown-value">{stabilityBreakdown.manual}%</span>
            </div>
            <div class="breakdown-bar">
              <div class="bar-fill manual" style="width: {stabilityBreakdown.manual}%"></div>
            </div>
            <span class="breakdown-desc">权重: 15%</span>
          </div>
        </div>
      </div>
      <div class="rule-note">
        <span class="note-icon">📋</span>
        <span class="note-text">规则5: 环境稳定分 = 正常×40% + 异常×25% + 超时×20% + 人工×15%</span>
      </div>
    </section>

    <section class="grade-section">
      <h2 class="section-title">分拣等级排名</h2>
      <div class="grade-ranking">
        {#each gradeRanking as item, index}
          <div class="ranking-item">
            <span class="ranking-position">#{index + 1}</span>
            <span class="ranking-bar" style="background: {item.color}; width: {(item.value / Math.max(grades.total, 1)) * 100}%"></span>
            <span class="ranking-label">{item.label}</span>
            <span class="ranking-value">{item.value}</span>
          </div>
        {/each}
      </div>
      <div class="grade-summary">
        <div class="summary-item">
          <span class="summary-label">A级率</span>
          <span class="summary-value success">{grades.total > 0 ? ((grades.gradeA / grades.total) * 100).toFixed(1) : 0}%</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">总批次</span>
          <span class="summary-value">{grades.total}</span>
        </div>
      </div>
    </section>
  </div>

  <section class="funnel-section">
    <h2 class="section-title">异常闭环漏斗</h2>
    <div class="funnel-container">
      {#each anomalyFunnel as step, index}
        <div class="funnel-step">
          <div class="funnel-bar" style="background: {step.color}; width: {(step.value / Math.max(anomalies.total, 1)) * 100}%">
            <span class="funnel-value">{step.value}</span>
          </div>
          <span class="funnel-label">{step.label}</span>
        </div>
      {/each}
    </div>
    <div class="funnel-stats">
      <div class="funnel-stat">
        <span class="stat-label">异常闭环率</span>
        <span class="stat-value">{(anomalies.total > 0 ? ((anomalies.closed + anomalies.resolved) / anomalies.total * 100) : 100).toFixed(1)}%</span>
      </div>
      <div class="funnel-stat">
        <span class="stat-label">平均处理时间</span>
        <span class="stat-value">-</span>
      </div>
    </div>
  </section>

  <section class="summary-section">
    <h2 class="section-title">综合统计</h2>
    <div class="summary-grid">
      <div class="summary-card">
        <h3 class="card-title">温室区块</h3>
        <div class="card-stats">
          <div class="card-stat">
            <span class="stat-value">{stats.totalBlocks}</span>
            <span class="stat-label">总计</span>
          </div>
          <div class="card-stat success">
            <span class="stat-value">{stats.activeBlocks}</span>
            <span class="stat-label">运行中</span>
          </div>
        </div>
      </div>

      <div class="summary-card">
        <h3 class="card-title">作物批次</h3>
        <div class="card-stats">
          <div class="card-stat">
            <span class="stat-value">{stats.totalBatches}</span>
            <span class="stat-label">总计</span>
          </div>
          <div class="card-stat info">
            <span class="stat-value">{stats.readyBatches}</span>
            <span class="stat-label">待采收</span>
          </div>
        </div>
      </div>

      <div class="summary-card">
        <h3 class="card-title">采收任务</h3>
        <div class="card-stats">
          <div class="card-stat">
            <span class="stat-value">{harvests.total}</span>
            <span class="stat-label">总计</span>
          </div>
          <div class="card-stat warning">
            <span class="stat-value">{harvests.delayed}</span>
            <span class="stat-label">延迟</span>
          </div>
        </div>
      </div>

      <div class="summary-card">
        <h3 class="card-title">异常记录</h3>
        <div class="card-stats">
          <div class="card-stat">
            <span class="stat-value">{anomalies.total}</span>
            <span class="stat-label">总计</span>
          </div>
          <div class="card-stat danger">
            <span class="stat-value">{anomalies.critical + anomalies.high}</span>
            <span class="stat-label">严重/高</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</div>

<style>
  .statistics-page {
    max-width: 1400px;
    margin: 0 auto;
  }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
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

  .refresh-btn {
    padding: 8px 16px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    background: white;
    font-size: 14px;
    cursor: pointer;
    color: #475569;
  }

  .refresh-btn:hover {
    background: #f8fafc;
  }

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 16px;
  }

  .trend-section,
  .funnel-section,
  .summary-section {
    background: white;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 20px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .trend-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }

  .trend-card {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
    border-radius: 12px;
    color: white;
  }

  .trend-card.primary { background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); }
  .trend-card.success { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); }
  .trend-card.info { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); }
  .trend-card.warning { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); }

  .trend-icon {
    font-size: 32px;
  }

  .trend-content {
    display: flex;
    flex-direction: column;
  }

  .trend-value {
    font-size: 28px;
    font-weight: 700;
  }

  .trend-label {
    font-size: 13px;
    opacity: 0.9;
  }

  .dashboard-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-bottom: 20px;
  }

  .stability-section,
  .grade-section {
    background: white;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .stability-content {
    display: flex;
    gap: 24px;
    margin-bottom: 16px;
  }

  .stability-score {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #f8fafc;
    border-radius: 12px;
    min-width: 100px;
  }

  .score-value {
    font-size: 36px;
    font-weight: 700;
    color: #1e293b;
  }

  .score-label {
    font-size: 12px;
    color: #64748b;
  }

  .stability-breakdown {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .breakdown-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .breakdown-header {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
  }

  .breakdown-label {
    color: #475569;
  }

  .breakdown-value {
    font-weight: 600;
    color: #1e293b;
  }

  .breakdown-bar {
    height: 8px;
    background: #e2e8f0;
    border-radius: 4px;
    overflow: hidden;
  }

  .bar-fill {
    height: 100%;
    border-radius: 4px;
    transition: width 0.3s ease;
  }

  .bar-fill.normal { background: #22c55e; }
  .bar-fill.abnormal { background: #f59e0b; }
  .bar-fill.timeout { background: #ef4444; }
  .bar-fill.manual { background: #8b5cf6; }

  .breakdown-desc {
    font-size: 11px;
    color: #94a3b8;
  }

  .rule-note {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px;
    background: #f0f9ff;
    border-radius: 8px;
    font-size: 13px;
    color: #0369a1;
  }

  .note-icon {
    font-size: 16px;
  }

  .grade-ranking {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .ranking-item {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .ranking-position {
    font-size: 12px;
    font-weight: 600;
    color: #64748b;
    width: 30px;
  }

  .ranking-bar {
    height: 24px;
    border-radius: 4px;
    min-width: 40px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 8px;
  }

  .ranking-label {
    font-size: 13px;
    color: #475569;
    width: 60px;
  }

  .ranking-value {
    font-size: 14px;
    font-weight: 600;
    color: #1e293b;
  }

  .grade-summary {
    display: flex;
    gap: 24px;
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #e2e8f0;
  }

  .summary-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .summary-label {
    font-size: 12px;
    color: #64748b;
  }

  .summary-value {
    font-size: 18px;
    font-weight: 600;
    color: #1e293b;
  }

  .summary-value.success {
    color: #22c55e;
  }

  .funnel-container {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .funnel-step {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .funnel-bar {
    height: 32px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    padding-left: 12px;
    min-width: 60px;
  }

  .funnel-value {
    font-size: 14px;
    font-weight: 600;
    color: white;
  }

  .funnel-label {
    font-size: 13px;
    color: #475569;
    width: 60px;
  }

  .funnel-stats {
    display: flex;
    gap: 32px;
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #e2e8f0;
  }

  .funnel-stat {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .stat-label {
    font-size: 12px;
    color: #64748b;
  }

  .stat-value {
    font-size: 18px;
    font-weight: 600;
    color: #1e293b;
  }

  .summary-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }

  .summary-card {
    background: #f8fafc;
    border-radius: 12px;
    padding: 20px;
  }

  .card-title {
    font-size: 14px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 12px;
  }

  .card-stats {
    display: flex;
    gap: 16px;
  }

  .card-stat {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .card-stat .stat-value {
    font-size: 24px;
    font-weight: 700;
    color: #1e293b;
  }

  .card-stat .stat-label {
    font-size: 11px;
    color: #64748b;
  }

  .card-stat.success .stat-value { color: #22c55e; }
  .card-stat.info .stat-value { color: #3b82f6; }
  .card-stat.warning .stat-value { color: #f59e0b; }
  .card-stat.danger .stat-value { color: #ef4444; }
</style>
