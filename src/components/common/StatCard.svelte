<script lang="ts">
  export let label: string = '';
  export let value: string | number;
  export let change: number | null = null;
  export let trend: 'up' | 'down' | 'neutral' = 'neutral';
</script>

<div class="stat-card">
  {#if label}
    <div class="stat-label">{label}</div>
  {/if}
  <div class="stat-value">{value}</div>
  {#if change !== null}
    <div class="stat-change" class:up={trend === 'up'} class:down={trend === 'down'}>
      {#if trend === 'up'}
        ↑
      {:else if trend === 'down'}
        ↓
      {/if}
      {change > 0 ? '+' : ''}{change}%
    </div>
  {/if}
</div>

<style>
  .stat-card {
    background: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .stat-label {
    font-size: 13px;
    color: #64748b;
    margin-bottom: 8px;
  }

  .stat-value {
    font-size: 28px;
    font-weight: 700;
    color: #1e293b;
  }

  .stat-change {
    font-size: 13px;
    margin-top: 4px;
    color: #94a3b8;
  }

  .stat-change.up {
    color: #22c55e;
  }

  .stat-change.down {
    color: #ef4444;
  }
</style>
