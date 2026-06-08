<script lang="ts">
  import type { GreenhouseBlock, BlockStatus } from '../../types';
  import Button from '../common/Button.svelte';

  export let block: Partial<GreenhouseBlock> = {};
  export let onSave: (block: GreenhouseBlock) => void;
  export let onCancel: () => void;

  let formData = {
    name: block?.name || '',
    status: (block?.status || 'active') as BlockStatus,
    responsible: block?.responsible || '',
    beds: block?.beds || 0,
    remark: block?.remark || ''
  };

  function handleSubmit() {
    const now = new Date().toISOString();
    const newBlock: GreenhouseBlock = {
      id: block?.id || `BLK-${Date.now()}`,
      name: formData.name,
      status: formData.status,
      responsible: formData.responsible,
      beds: formData.beds,
      createdAt: block?.createdAt || now,
      updatedAt: now,
      remark: formData.remark
    };
    onSave(newBlock);
  }
</script>

<form class="block-form" on:submit|preventDefault={handleSubmit}>
  <div class="form-group">
    <label class="form-label">名称</label>
    <input type="text" class="form-input" bind:value={formData.name} required />
  </div>

  <div class="form-group">
    <label class="form-label">状态</label>
    <select class="form-select" bind:value={formData.status}>
      <option value="active">运行中</option>
      <option value="inactive">已停用</option>
      <option value="maintenance">维护中</option>
    </select>
  </div>

  <div class="form-group">
    <label class="form-label">负责人</label>
    <input type="text" class="form-input" bind:value={formData.responsible} required />
  </div>

  <div class="form-group">
    <label class="form-label">床位数</label>
    <input type="number" class="form-input" bind:value={formData.beds} min="1" required />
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
  .block-form {
    display: flex;
    flex-direction: column;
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
