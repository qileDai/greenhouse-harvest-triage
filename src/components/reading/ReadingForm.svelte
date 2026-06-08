<script lang="ts">
  import type { EnvironmentReading, ReadingStatus } from '../../types';
  import Button from '../common/Button.svelte';

  export let reading: Partial<EnvironmentReading> = {};
  export let onSave: (reading: EnvironmentReading) => void;
  export let onCancel: () => void;

  let formData = {
    name: reading?.name || '',
    status: (reading?.status || 'normal') as ReadingStatus,
    responsible: reading?.responsible || '',
    harvestBasketNo: reading?.harvestBasketNo || '',
    temperature: reading?.temperature ?? 25,
    humidity: reading?.humidity ?? 60,
    remark: reading?.remark || ''
  };

  function handleSubmit() {
    const now = new Date().toISOString();
    const newReading: EnvironmentReading = {
      id: reading?.id || `RD-${Date.now()}`,
      name: formData.name,
      status: formData.status,
      responsible: formData.responsible,
      harvestBasketNo: formData.harvestBasketNo,
      temperature: formData.temperature,
      humidity: formData.humidity,
      createdAt: reading?.createdAt || now,
      updatedAt: now,
      remark: formData.remark
    };
    onSave(newReading);
  }

  function checkThresholds() {
    if (formData.temperature > 30) {
      alert('温度超过30°C阈值，将生成异常告警');
    }
    if (formData.humidity > 85) {
      alert('湿度超过85%阈值，将生成异常告警');
    }
  }
</script>

<form class="reading-form" on:submit|preventDefault={handleSubmit}>
  <div class="form-group">
    <label class="form-label">名称</label>
    <input type="text" class="form-input" bind:value={formData.name} required />
  </div>

  <div class="form-row">
    <div class="form-group">
      <label class="form-label">温度 (°C)</label>
      <input
        type="number"
        class="form-input"
        bind:value={formData.temperature}
        min="-50"
        max="100"
        on:blur={checkThresholds}
        required
      />
    </div>

    <div class="form-group">
      <label class="form-label">湿度 (%)</label>
      <input
        type="number"
        class="form-input"
        bind:value={formData.humidity}
        min="0"
        max="100"
        on:blur={checkThresholds}
        required
      />
    </div>
  </div>

  <div class="form-group">
    <label class="form-label">状态</label>
    <select class="form-select" bind:value={formData.status}>
      <option value="normal">正常</option>
      <option value="warning">警告</option>
      <option value="critical">严重</option>
      <option value="resolved">已解决</option>
    </select>
  </div>

  <div class="form-group">
    <label class="form-label">负责人</label>
    <input type="text" class="form-input" bind:value={formData.responsible} required />
  </div>

  <div class="form-group">
    <label class="form-label">采收筐号</label>
    <input type="text" class="form-input" bind:value={formData.harvestBasketNo} required />
  </div>

  <div class="form-group">
    <label class="form-label">备注</label>
    <textarea class="form-textarea" bind:value={formData.remark} rows="3"></textarea>
  </div>

  <div class="form-actions">
    <Button variant="secondary" on:click={onCancel}>取消</Button>
    <Button variant="primary" type="submit">保存</Button>
  </div>
</form>

<style>
  .reading-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .form-label {
    font-size: 13px;
    font-weight: 500;
    color: #374151;
  }

  .form-input,
  .form-select,
  .form-textarea {
    padding: 10px 12px;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 14px;
    transition: border-color 0.2s ease;
  }

  .form-input:focus,
  .form-select:focus,
  .form-textarea:focus {
    outline: none;
    border-color: #3b82f6;
  }

  .form-textarea {
    resize: vertical;
  }

  .form-actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    margin-top: 8px;
  }
</style>
