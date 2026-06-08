<script lang="ts">
  import { onMount } from 'svelte';
  import { rulesService } from '../services/rules';
  import { storageService } from '../services/storage';
  import Button from '../components/common/Button.svelte';
  import StatCard from '../components/common/StatCard.svelte';
  import type { RuleConfig } from '../types';

  let ruleConfig: RuleConfig = rulesService.getRuleConfig();

  let tempThreshold = ruleConfig.temperatureThreshold;
  let humidityThreshold = ruleConfig.humidityThreshold;
  let exceedDuration = ruleConfig.exceedDurationMinutes;

  let weights = { ...ruleConfig.weights };
  let stabilityWeights = { ...ruleConfig.stabilityWeights };

  let simulatedOnTimeRate = 0;
  let simulatedStabilityScore = 0;
  let hasSimulated = false;

  function loadConfig() {
    ruleConfig = rulesService.getRuleConfig();
    tempThreshold = ruleConfig.temperatureThreshold;
    humidityThreshold = ruleConfig.humidityThreshold;
    exceedDuration = ruleConfig.exceedDurationMinutes;
    weights = { ...ruleConfig.weights };
    stabilityWeights = { ...ruleConfig.stabilityWeights };
  }

  function handleSimulate() {
    const newConfig: Partial<RuleConfig> = {
      temperatureThreshold: tempThreshold,
      humidityThreshold: humidityThreshold,
      exceedDurationMinutes: exceedDuration,
      weights,
      stabilityWeights
    };

    const result = rulesService.simulateThresholdChange(newConfig);
    simulatedOnTimeRate = result.harvestOnTimeRate;
    simulatedStabilityScore = result.environmentStabilityScore;
    hasSimulated = true;
  }

  function handleApplyConfig() {
    const newConfig: Partial<RuleConfig> = {
      temperatureThreshold: tempThreshold,
      humidityThreshold: humidityThreshold,
      exceedDurationMinutes: exceedDuration,
      weights,
      stabilityWeights
    };

    rulesService.updateRuleConfig(newConfig);
    alert('配置已保存');
    loadConfig();
  }

  function handleReset() {
    loadConfig();
    hasSimulated = false;
  }

  function getCurrentStats() {
    return rulesService.getStatistics();
  }

  $: currentStats = getCurrentStats();
</script>

<div class="simulator-page">
  <header class="page-header">
    <div class="header-left">
      <h1 class="page-title">标记分级结果规则模拟器</h1>
      <p class="page-subtitle">Grading Rule Simulator</p>
    </div>
  </header>

  <section class="current-stats">
    <h2 class="section-title">当前系统指标</h2>
    <div class="stats-grid">
      <StatCard
        label="采收准时率"
        value="{currentStats.harvestOnTimeRate}%"
        variant={currentStats.harvestOnTimeRate >= 80 ? 'success' : 'warning'}
      />
      <StatCard
        label="环境稳定分"
        value={currentStats.environmentStabilityScore}
        variant={currentStats.environmentStabilityScore >= 70 ? 'success' : 'warning'}
      />
      <StatCard
        label="一级品占比"
        value="{currentStats.gradeARatio}%"
        variant={currentStats.gradeARatio >= 60 ? 'success' : 'warning'}
      />
    </div>
  </section>

  <section class="config-section">
    <h2 class="section-title">阈值配置</h2>
    <div class="config-grid">
      <div class="config-item">
        <label class="config-label">温度阈值 (°C)</label>
        <div class="slider-container">
          <input
            type="range"
            min="20"
            max="40"
            bind:value={tempThreshold}
            class="slider"
          />
          <span class="slider-value">{tempThreshold}°C</span>
        </div>
        <p class="config-hint">超过此温度将被视为越界</p>
      </div>

      <div class="config-item">
        <label class="config-label">湿度阈值 (%)</label>
        <div class="slider-container">
          <input
            type="range"
            min="60"
            max="100"
            bind:value={humidityThreshold}
            class="slider"
          />
          <span class="slider-value">{humidityThreshold}%</span>
        </div>
        <p class="config-hint">超过此湿度将被视为越界</p>
      </div>

      <div class="config-item">
        <label class="config-label">持续超限时间 (分钟)</label>
        <div class="slider-container">
          <input
            type="range"
            min="10"
            max="60"
            bind:value={exceedDuration}
            class="slider"
          />
          <span class="slider-value">{exceedDuration}分钟</span>
        </div>
        <p class="config-hint">持续超限超过此时间才生成异常</p>
      </div>
    </div>
  </section>

  <section class="config-section">
    <h2 class="section-title">采收准时率权重配置</h2>
    <div class="weights-grid">
      <div class="weight-item">
        <label class="weight-label">区块状态权重</label>
        <input type="number" bind:value={weights.blockStatus} min="0" max="1" step="0.05" class="weight-input" />
        <span class="weight-value">{(weights.blockStatus * 100).toFixed(0)}%</span>
      </div>
      <div class="weight-item">
        <label class="weight-label">批次完整性权重</label>
        <input type="number" bind:value={weights.batchIntegrity} min="0" max="1" step="0.05" class="weight-input" />
        <span class="weight-value">{(weights.batchIntegrity * 100).toFixed(0)}%</span>
      </div>
      <div class="weight-item">
        <label class="weight-label">读数准时性权重</label>
        <input type="number" bind:value={weights.readingTimeliness} min="0" max="1" step="0.05" class="weight-input" />
        <span class="weight-value">{(weights.readingTimeliness * 100).toFixed(0)}%</span>
      </div>
      <div class="weight-item">
        <label class="weight-label">异常次数权重</label>
        <input type="number" bind:value={weights.anomalyCount} min="0" max="1" step="0.05" class="weight-input" />
        <span class="weight-value">{(weights.anomalyCount * 100).toFixed(0)}%</span>
      </div>
    </div>
    <p class="total-hint">总计: {((weights.blockStatus + weights.batchIntegrity + weights.readingTimeliness + weights.anomalyCount) * 100).toFixed(0)}%</p>
  </section>

  <section class="config-section">
    <h2 class="section-title">环境稳定分权重配置</h2>
    <div class="weights-grid">
      <div class="weight-item">
        <label class="weight-label">正常读数权重</label>
        <input type="number" bind:value={stabilityWeights.normal} min="0" max="1" step="0.05" class="weight-input" />
        <span class="weight-value">{(stabilityWeights.normal * 100).toFixed(0)}%</span>
      </div>
      <div class="weight-item">
        <label class="weight-label">异常读数权重</label>
        <input type="number" bind:value={stabilityWeights.abnormal} min="0" max="1" step="0.05" class="weight-input" />
        <span class="weight-value">{(stabilityWeights.abnormal * 100).toFixed(0)}%</span>
      </div>
      <div class="weight-item">
        <label class="weight-label">超时异常权重</label>
        <input type="number" bind:value={stabilityWeights.timeout} min="0" max="1" step="0.05" class="weight-input" />
        <span class="weight-value">{(stabilityWeights.timeout * 100).toFixed(0)}%</span>
      </div>
      <div class="weight-item">
        <label class="weight-label">人工调整权重</label>
        <input type="number" bind:value={stabilityWeights.manual} min="0" max="1" step="0.05" class="weight-input" />
        <span class="weight-value">{(stabilityWeights.manual * 100).toFixed(0)}%</span>
      </div>
    </div>
    <p class="total-hint">总计: {((stabilityWeights.normal + stabilityWeights.abnormal + stabilityWeights.timeout + stabilityWeights.manual) * 100).toFixed(0)}%</p>
  </section>

  <section class="action-section">
    <div class="action-buttons">
      <Button variant="primary" on:click={handleSimulate}>预览效果</Button>
      <Button variant="success" on:click={handleApplyConfig}>应用配置</Button>
      <Button variant="secondary" on:click={handleReset}>重置</Button>
    </div>
  </section>

  {#if hasSimulated}
    <section class="simulation-result">
      <h2 class="section-title">模拟结果预览</h2>
      <div class="result-grid">
        <div class="result-card" class:improved={simulatedOnTimeRate > currentStats.harvestOnTimeRate}>
          <div class="result-label">采收准时率</div>
          <div class="result-values">
            <span class="current-value">{currentStats.harvestOnTimeRate}%</span>
            <span class="arrow">→</span>
            <span class="simulated-value">{simulatedOnTimeRate}%</span>
          </div>
          <div class="result-change" class:positive={simulatedOnTimeRate > currentStats.harvestOnTimeRate}>
            {simulatedOnTimeRate > currentStats.harvestOnTimeRate ? '+' : ''}{(simulatedOnTimeRate - currentStats.harvestOnTimeRate).toFixed(1)}%
          </div>
        </div>

        <div class="result-card" class:improved={simulatedStabilityScore > currentStats.environmentStabilityScore}>
          <div class="result-label">环境稳定分</div>
          <div class="result-values">
            <span class="current-value">{currentStats.environmentStabilityScore}</span>
            <span class="arrow">→</span>
            <span class="simulated-value">{simulatedStabilityScore}</span>
          </div>
          <div class="result-change" class:positive={simulatedStabilityScore > currentStats.environmentStabilityScore}>
            {simulatedStabilityScore > currentStats.environmentStabilityScore ? '+' : ''}{(simulatedStabilityScore - currentStats.environmentStabilityScore).toFixed(1)}
          </div>
        </div>
      </div>
    </section>
  {/if}

  <section class="rules-info">
    <h2 class="section-title">业务规则说明</h2>
    <div class="rules-list">
      <div class="rule-item">
        <span class="rule-icon">📋</span>
        <div class="rule-content">
          <h4 class="rule-title">规则1: 温湿度越界强制异常生成</h4>
          <p class="rule-desc">当温湿度越界出现且持续超过配置阈值时，系统必须生成高优先级异常，并禁止直接归档。</p>
        </div>
      </div>
      <div class="rule-item">
        <span class="rule-icon">📊</span>
        <div class="rule-content">
          <h4 class="rule-title">规则2: 采收准时率加权计算</h4>
          <p class="rule-desc">采收准时率根据温室区块状态(30%)、作物批次完整性(30%)、记录环境读数准时情况(25%)和异常次数(15%)加权计算。</p>
        </div>
      </div>
      <div class="rule-item">
        <span class="rule-icon">🔒</span>
        <div class="rule-content">
          <h4 class="rule-title">规则3: 采收窗口完成前禁止最终关闭</h4>
          <p class="rule-desc">安排采收窗口完成前不能进入最终关闭状态，若存在采收延迟必须先生成复核任务。</p>
        </div>
      </div>
      <div class="rule-item">
        <span class="rule-icon">⚡</span>
        <div class="rule-content">
          <h4 class="rule-title">规则4: 资源冲突检测</h4>
          <p class="rule-desc">同一环境读数在同一时间窗口内不能重复占用关键资源，冲突时给出替代建议。</p>
        </div>
      </div>
      <div class="rule-item">
        <span class="rule-icon">📈</span>
        <div class="rule-content">
          <h4 class="rule-title">规则5: 环境稳定分来源拆解</h4>
          <p class="rule-desc">统计页必须能解释环境稳定分变化来源，拆分为正常(40%)、异常(25%)、超时(20%)和人工调整(15%)四类。</p>
        </div>
      </div>
    </div>
  </section>
</div>

<style>
  .simulator-page {
    max-width: 1200px;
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

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 16px;
  }

  .current-stats,
  .config-section,
  .action-section,
  .simulation-result,
  .rules-info {
    background: white;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 20px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  .config-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }

  .config-item {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .config-label {
    font-size: 14px;
    font-weight: 500;
    color: #374151;
  }

  .slider-container {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .slider {
    flex: 1;
    height: 6px;
    -webkit-appearance: none;
    background: #e2e8f0;
    border-radius: 3px;
  }

  .slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 18px;
    height: 18px;
    background: #3b82f6;
    border-radius: 50%;
    cursor: pointer;
  }

  .slider-value {
    font-size: 16px;
    font-weight: 600;
    color: #1e293b;
    min-width: 60px;
  }

  .config-hint {
    font-size: 12px;
    color: #94a3b8;
    margin: 0;
  }

  .weights-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }

  .weight-item {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px;
    background: #f8fafc;
    border-radius: 8px;
  }

  .weight-label {
    font-size: 12px;
    color: #64748b;
  }

  .weight-input {
    padding: 8px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 14px;
    width: 100%;
  }

  .weight-value {
    font-size: 14px;
    font-weight: 600;
    color: #3b82f6;
  }

  .total-hint {
    font-size: 13px;
    color: #64748b;
    margin-top: 12px;
    text-align: right;
  }

  .action-buttons {
    display: flex;
    gap: 12px;
    justify-content: center;
  }

  .result-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }

  .result-card {
    padding: 24px;
    background: #f8fafc;
    border-radius: 12px;
    border: 2px solid transparent;
  }

  .result-card.improved {
    border-color: #22c55e;
    background: #f0fdf4;
  }

  .result-label {
    font-size: 14px;
    color: #64748b;
    margin-bottom: 12px;
  }

  .result-values {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 8px;
  }

  .current-value {
    font-size: 24px;
    color: #94a3b8;
  }

  .arrow {
    font-size: 20px;
    color: #cbd5e1;
  }

  .simulated-value {
    font-size: 24px;
    font-weight: 700;
    color: #1e293b;
  }

  .result-change {
    font-size: 14px;
    color: #94a3b8;
  }

  .result-change.positive {
    color: #22c55e;
    font-weight: 600;
  }

  .rules-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .rule-item {
    display: flex;
    gap: 16px;
    padding: 16px;
    background: #f8fafc;
    border-radius: 8px;
  }

  .rule-icon {
    font-size: 24px;
  }

  .rule-content {
    flex: 1;
  }

  .rule-title {
    font-size: 14px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 4px;
  }

  .rule-desc {
    font-size: 13px;
    color: #64748b;
    margin: 0;
    line-height: 1.5;
  }
</style>
