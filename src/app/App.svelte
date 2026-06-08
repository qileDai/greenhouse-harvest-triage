<script lang="ts">
  import { onMount } from 'svelte';
  import { storageService } from '../services/storage';
  import { blockStore } from '../stores/blockStore';
  import { batchStore } from '../stores/batchStore';
  import { readingStore } from '../stores/readingStore';
  import { harvestStore } from '../stores/harvestStore';
  import { gradeStore } from '../stores/gradeStore';
  import { anomalyStore } from '../stores/anomalyStore';
  import { handoverStore } from '../stores/handoverStore';
  import { processingStore } from '../stores/processingStore';
  import { eventStore } from '../stores/eventStore';
  import Navigation from '../components/common/Navigation.svelte';
  import Home from '../pages/Home.svelte';
  import Readings from '../pages/Readings.svelte';
  import Harvest from '../pages/Harvest.svelte';
  import Anomalies from '../pages/Anomalies.svelte';
  import Simulator from '../pages/Simulator.svelte';
  import Statistics from '../pages/Statistics.svelte';
  import Data from '../pages/Data.svelte';

  let currentPage = 'home';
  let initialized = false;

  const pages = [
    { id: 'home', path: '/', label: '温室总览' },
    { id: 'readings', path: '/readings', label: '环境读数' },
    { id: 'harvest', path: '/harvest', label: '采收窗口' },
    { id: 'anomalies', path: '/anomalies', label: '异常队列' },
    { id: 'simulator', path: '/simulator', label: '规则模拟' },
    { id: 'statistics', path: '/statistics', label: '统计分析' },
    { id: 'data', path: '/data', label: '数据管理' }
  ];

  function navigateTo(pageId: string) {
    currentPage = pageId;
    window.location.hash = pageId;
  }

  onMount(() => {
    storageService.initialize();
    blockStore.load();
    batchStore.load();
    readingStore.load();
    harvestStore.load();
    gradeStore.load();
    anomalyStore.load();
    handoverStore.load();
    processingStore.load();
    eventStore.load();

    initialized = true;

    const hash = window.location.hash.replace('#', '');
    if (hash && pages.some(p => p.id === hash)) {
      currentPage = hash;
    }
  });
</script>

<div class="app">
  <Navigation {pages} {currentPage} on:navigate={(e) => navigateTo(e.detail)} />

  <main class="main-content">
    {#if initialized}
      {#if currentPage === 'home'}
        <Home />
      {:else if currentPage === 'readings'}
        <Readings />
      {:else if currentPage === 'harvest'}
        <Harvest />
      {:else if currentPage === 'anomalies'}
        <Anomalies />
      {:else if currentPage === 'simulator'}
        <Simulator />
      {:else if currentPage === 'statistics'}
        <Statistics />
      {:else if currentPage === 'data'}
        <Data />
      {/if}
    {:else}
      <div class="loading">加载中...</div>
    {/if}
  </main>
</div>

<style>
  :global(*) {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  :global(body) {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    background-color: #f8fafc;
    color: #1e293b;
    line-height: 1.6;
  }

  .app {
    display: flex;
    min-height: 100vh;
  }

  .main-content {
    flex: 1;
    padding: 24px;
    overflow-y: auto;
    max-height: 100vh;
  }

  .loading {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    font-size: 18px;
    color: #64748b;
  }
</style>
