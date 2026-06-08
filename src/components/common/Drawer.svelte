<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let open: boolean = false;
  export let title: string = '';

  const dispatch = createEventDispatcher();

  function handleClose() {
    open = false;
    dispatch('close');
  }

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      handleClose();
    }
  }
</script>

<svelte:window on:keydown={handleKeydown} />

{#if open}
  <div class="drawer-backdrop" on:click={handleBackdropClick} role="dialog" aria-modal="true">
    <aside class="drawer">
      <header class="drawer-header">
        <h2 class="drawer-title">{title}</h2>
        <button class="close-btn" on:click={handleClose}>×</button>
      </header>

      <div class="drawer-content">
        <slot />
      </div>

      {#if $$slots.footer}
        <footer class="drawer-footer">
          <slot name="footer" />
        </footer>
      {/if}
    </aside>
  </div>
{/if}

<style>
  .drawer-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.4);
    display: flex;
    justify-content: flex-end;
    z-index: 1000;
  }

  .drawer {
    width: 480px;
    max-width: 90vw;
    height: 100%;
    background: white;
    display: flex;
    flex-direction: column;
    box-shadow: -4px 0 24px rgba(0, 0, 0, 0.15);
  }

  .drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 24px;
    border-bottom: 1px solid #e2e8f0;
  }

  .drawer-title {
    font-size: 18px;
    font-weight: 600;
    color: #1e293b;
  }

  .close-btn {
    width: 32px;
    height: 32px;
    border: none;
    background: #f1f5f9;
    border-radius: 6px;
    font-size: 24px;
    cursor: pointer;
    color: #64748b;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .close-btn:hover {
    background: #e2e8f0;
  }

  .drawer-content {
    flex: 1;
    padding: 24px;
    overflow-y: auto;
  }

  .drawer-footer {
    padding: 16px 24px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    gap: 12px;
    justify-content: flex-end;
  }
</style>
