<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let pages: { id: string; path: string; label: string }[];
  export let currentPage: string;

  const dispatch = createEventDispatcher();

  function handleNavigate(pageId: string) {
    dispatch('navigate', pageId);
  }

  const icons: Record<string, string> = {
    home: '🏠',
    readings: '📊',
    harvest: '🌾',
    anomalies: '⚠️',
    simulator: '⚙️',
    statistics: '📈',
    data: '💾'
  };
</script>

<nav class="navigation">
  <div class="nav-header">
    <h1 class="nav-title">温室采收分诊台</h1>
    <p class="nav-subtitle">Greenhouse Harvest Triage</p>
  </div>

  <ul class="nav-list">
    {#each pages as page}
      <li>
        <button
          class="nav-item"
          class:active={currentPage === page.id}
          on:click={() => handleNavigate(page.id)}
        >
          <span class="nav-icon">{icons[page.id] || '📁'}</span>
          <span class="nav-label">{page.label}</span>
        </button>
      </li>
    {/each}
  </ul>

  <div class="nav-footer">
    <p class="version">v1.0.0</p>
  </div>
</nav>

<style>
  .navigation {
    width: 240px;
    background: linear-gradient(180deg, #1e3a5f 0%, #0f172a 100%);
    color: #f8fafc;
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }

  .nav-header {
    padding: 24px 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }

  .nav-title {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 4px;
  }

  .nav-subtitle {
    font-size: 12px;
    opacity: 0.6;
  }

  .nav-list {
    list-style: none;
    padding: 12px 0;
    flex: 1;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 12px 20px;
    border: none;
    background: transparent;
    color: #94a3b8;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;
  }

  .nav-item:hover {
    background: rgba(255, 255, 255, 0.05);
    color: #f8fafc;
  }

  .nav-item.active {
    background: rgba(59, 130, 246, 0.2);
    color: #3b82f6;
    border-right: 3px solid #3b82f6;
  }

  .nav-icon {
    font-size: 18px;
  }

  .nav-label {
    font-weight: 500;
  }

  .nav-footer {
    padding: 16px 20px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }

  .version {
    font-size: 12px;
    opacity: 0.4;
  }
</style>
