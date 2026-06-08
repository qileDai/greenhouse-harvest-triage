<script lang="ts">
  export let label: string = '';
  export let value: string | number;
  export let variant: 'default' | 'success' | 'warning' | 'danger' | 'info' = 'default';
  export let size: 'sm' | 'md' = 'md';
</script>

<span class="badge badge-{variant} badge-{size}">
  {#if label}
    <span class="badge-label">{label}</span>
  {/if}
  <span class="badge-value">{value}</span>
</span>

<style>
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border-radius: 9999px;
    font-weight: 500;
    white-space: nowrap;
  }

  .badge-sm {
    padding: 2px 8px;
    font-size: 11px;
  }

  .badge-md {
    padding: 4px 12px;
    font-size: 12px;
  }

  .badge-default {
    background: #e2e8f0;
    color: #475569;
  }

  .badge-success {
    background: #dcfce7;
    color: #166534;
  }

  .badge-warning {
    background: #fef3c7;
    color: #92400e;
  }

  .badge-danger {
    background: #fee2e2;
    color: #991b1b;
  }

  .badge-info {
    background: #dbeafe;
    color: #1e40af;
  }

  .badge-label {
    opacity: 0.8;
  }
</style>
