<script lang="ts">
  import { exportService } from '../services/export';
  import Button from '../components/common/Button.svelte';
  import Modal from '../components/common/Modal.svelte';

  let showImportModal = false;
  let importResult: { success: boolean; error?: string; recordCount?: number } | null = null;
  let isDragging = false;

  function handleExportJSON() {
    exportService.downloadJSON();
  }

  function handleExportCSV() {
    exportService.downloadCSV();
  }

  function handleReset() {
    if (confirm('确定要重置所有数据吗？这将恢复演示数据到初始状态。')) {
      exportService.resetToSeed();
      window.location.reload();
    }
  }

  function handleFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      handleFile(input.files[0]);
    }
  }

  function handleFileDrop(event: DragEvent) {
    event.preventDefault();
    isDragging = false;
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      handleFile(event.dataTransfer.files[0]);
    }
  }

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    isDragging = true;
  }

  function handleDragLeave() {
    isDragging = false;
  }

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const result = exportService.importFromJSON(content);
      importResult = result;
      if (result.success) {
        alert(`成功导入 ${result.recordCount} 条记录`);
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    };
    reader.readAsText(file);
  }

  function closeImportModal() {
    showImportModal = false;
    importResult = null;
  }
</script>

<div class="data-page">
  <header class="page-header">
    <div class="header-left">
      <h1 class="page-title">导入导出与本地 Seed</h1>
      <p class="page-subtitle">Import / Export & Local Seed</p>
    </div>
  </header>

  <section class="info-section">
    <div class="info-card">
      <span class="info-icon">ℹ️</span>
      <div class="info-content">
        <h3 class="info-title">数据管理说明</h3>
        <p class="info-text">
          所有数据存储在浏览器本地(localStorage)，支持导入JSON格式数据进行恢复或迁移。
          导出数据可用于备份或在其他浏览器中导入恢复。
        </p>
      </div>
    </div>
  </section>

  <section class="export-section">
    <h2 class="section-title">导出数据</h2>
    <div class="export-cards">
      <div class="export-card">
        <div class="export-icon">📄</div>
        <div class="export-content">
          <h3 class="export-title">导出为 JSON</h3>
          <p class="export-desc">导出完整数据格式，支持完整导入恢复</p>
        </div>
        <Button variant="primary" on:click={handleExportJSON}>导出 JSON</Button>
      </div>

      <div class="export-card">
        <div class="export-icon">📊</div>
        <div class="export-content">
          <h3 class="export-title">导出为 CSV</h3>
          <p class="export-desc">导出表格数据格式，便于在Excel中查看</p>
        </div>
        <Button variant="secondary" on:click={handleExportCSV}>导出 CSV</Button>
      </div>
    </div>
  </section>

  <section class="import-section">
    <h2 class="section-title">导入数据</h2>
    <div
      class="import-dropzone"
      class:dragging={isDragging}
      on:drop={handleFileDrop}
      on:dragover={handleDragOver}
      on:dragleave={handleDragLeave}
      role="button"
      tabindex="0"
    >
      <div class="dropzone-content">
        <span class="dropzone-icon">📁</span>
        <h3 class="dropzone-title">拖拽 JSON 文件到此处</h3>
        <p class="dropzone-desc">或点击下方按钮选择文件</p>
        <input
          type="file"
          accept=".json"
          class="file-input"
          id="file-input"
          on:change={handleFileSelect}
        />
        <label for="file-input" class="file-label">
          <Button variant="primary">选择 JSON 文件</Button>
        </label>
      </div>
    </div>

    {#if importResult}
      <div class="import-result" class:success={importResult.success} class:error={!importResult.success}>
        {#if importResult.success}
          <span class="result-icon">✓</span>
          <span class="result-text">成功导入 {importResult.recordCount} 条记录</span>
        {:else}
          <span class="result-icon">✗</span>
          <span class="result-text">导入失败: {importResult.error}</span>
        {/if}
      </div>
    {/if}
  </section>

  <section class="seed-section">
    <h2 class="section-title">演示数据</h2>
    <div class="seed-content">
      <div class="seed-info">
        <h3 class="seed-title">一键重置演示数据</h3>
        <p class="seed-desc">
          恢复所有数据到初始演示状态，包含30+条示例数据，覆盖正常、异常、超时、已关闭和待复核状态。
        </p>
        <ul class="seed-features">
          <li>温室区块: 5条 (运行中/维护中/停用)</li>
          <li>作物批次: 6条 (生长中/待采收/已采收)</li>
          <li>环境读数: 7条 (正常/警告/严重)</li>
          <li>采收任务: 5条 (待采收/采收中/已完成/已延迟)</li>
          <li>分拣等级: 6条 (待分级/已分级/已发货)</li>
          <li>异常记录: 6条 (待处理/调查中/已解决/已关闭)</li>
        </ul>
      </div>
      <Button variant="danger" on:click={handleReset}>重置为演示数据</Button>
    </div>
  </section>

  <section class="data-structure-section">
    <h2 class="section-title">数据结构</h2>
    <div class="structure-grid">
      <div class="structure-card">
        <h4 class="structure-title">温室区块</h4>
        <div class="structure-fields">
          <code>id, name, status, responsible, beds, createdAt, updatedAt, remark</code>
        </div>
      </div>
      <div class="structure-card">
        <h4 class="structure-title">作物批次</h4>
        <div class="structure-fields">
          <code>id, name, status, responsible, substrateMoisture, createdAt, updatedAt, remark</code>
        </div>
      </div>
      <div class="structure-card">
        <h4 class="structure-title">环境读数</h4>
        <div class="structure-fields">
          <code>id, name, status, responsible, harvestBasketNo, temperature, humidity, createdAt, updatedAt, remark</code>
        </div>
      </div>
      <div class="structure-card">
        <h4 class="structure-title">采收任务</h4>
        <div class="structure-fields">
          <code>id, name, status, responsible, gradeLabel, blockId, batchId, scheduledTime, createdAt, updatedAt, remark</code>
        </div>
      </div>
      <div class="structure-card">
        <h4 class="structure-title">分拣等级</h4>
        <div class="structure-fields">
          <code>id, name, status, responsible, handoverNo, grade, createdAt, updatedAt, remark</code>
        </div>
      </div>
      <div class="structure-card">
        <h4 class="structure-title">异常记录</h4>
        <div class="structure-fields">
          <code>id, name, status, severity, type, blockId, deadline, responsible, createdAt, updatedAt, remark</code>
        </div>
      </div>
      <div class="structure-card">
        <h4 class="structure-title">交接批次</h4>
        <div class="structure-fields">
          <code>id, name, status, responsible, substrateMoisture, batchIds, createdAt, updatedAt, remark</code>
        </div>
      </div>
      <div class="structure-card">
        <h4 class="structure-title">处理记录</h4>
        <div class="structure-fields">
          <code>id, name, status, responsible, harvestBasketNo, anomalyId, createdAt, updatedAt, remark</code>
        </div>
      </div>
      <div class="structure-card">
        <h4 class="structure-title">异常事件</h4>
        <div class="structure-fields">
          <code>id, name, status, responsible, gradeLabel, anomalyRecordId, eventType, createdAt, updatedAt, remark</code>
        </div>
      </div>
    </div>
  </section>
</div>

<style>
  .data-page {
    max-width: 1000px;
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

  .info-section,
  .export-section,
  .import-section,
  .seed-section,
  .data-structure-section {
    background: white;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 20px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .info-card {
    display: flex;
    gap: 16px;
    padding: 20px;
    background: #f0f9ff;
    border-radius: 12px;
    border: 1px solid #bae6fd;
  }

  .info-icon {
    font-size: 24px;
  }

  .info-title {
    font-size: 15px;
    font-weight: 600;
    color: #0369a1;
    margin-bottom: 4px;
  }

  .info-text {
    font-size: 14px;
    color: #0369a1;
    margin: 0;
    line-height: 1.5;
  }

  .export-cards {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }

  .export-card {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
    background: #f8fafc;
    border-radius: 12px;
  }

  .export-icon {
    font-size: 32px;
  }

  .export-content {
    flex: 1;
  }

  .export-title {
    font-size: 14px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 4px;
  }

  .export-desc {
    font-size: 13px;
    color: #64748b;
    margin: 0;
  }

  .import-dropzone {
    border: 2px dashed #e2e8f0;
    border-radius: 12px;
    padding: 48px;
    text-align: center;
    transition: all 0.2s ease;
  }

  .import-dropzone.dragging {
    border-color: #3b82f6;
    background: #eff6ff;
  }

  .dropzone-icon {
    font-size: 48px;
    margin-bottom: 16px;
  }

  .dropzone-title {
    font-size: 16px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 8px;
  }

  .dropzone-desc {
    font-size: 14px;
    color: #64748b;
    margin-bottom: 20px;
  }

  .file-input {
    display: none;
  }

  .file-label {
    cursor: pointer;
    display: inline-block;
  }

  .import-result {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 16px;
    padding: 12px 16px;
    border-radius: 8px;
  }

  .import-result.success {
    background: #dcfce7;
  }

  .import-result.error {
    background: #fee2e2;
  }

  .result-icon {
    font-size: 16px;
  }

  .import-result.success .result-icon { color: #22c55e; }
  .import-result.error .result-icon { color: #ef4444; }

  .result-text {
    font-size: 14px;
  }

  .import-result.success .result-text { color: #166534; }
  .import-result.error .result-text { color: #991b1b; }

  .seed-content {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 24px;
  }

  .seed-info {
    flex: 1;
  }

  .seed-title {
    font-size: 15px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 8px;
  }

  .seed-desc {
    font-size: 14px;
    color: #64748b;
    margin-bottom: 16px;
    line-height: 1.5;
  }

  .seed-features {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .seed-features li {
    font-size: 13px;
    color: #475569;
    padding: 6px 0;
  }

  .structure-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
  }

  .structure-card {
    padding: 16px;
    background: #f8fafc;
    border-radius: 8px;
  }

  .structure-title {
    font-size: 13px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 8px;
  }

  .structure-fields code {
    font-size: 10px;
    color: #64748b;
    word-break: break-all;
  }
</style>
