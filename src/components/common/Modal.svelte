<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let open: boolean = false;
  export let title: string = '';

  const dispatch = createEventDispatcher();

  function handleClose() {
    open = false;
    dispatch('close');
  }

  function handleConfirm() {
    dispatch('confirm');
    handleClose();
  }

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  }
</script>

{#if open}
  <div class="modal-backdrop" on:click={handleBackdropClick} role="dialog" aria-modal="true">
    <div class="modal">
      <header class="modal-header">
        <h2 class="modal-title">{title}</h2>
      </header>

      <div class="modal-content">
        <slot />
      </div>

      <footer class="modal-footer">
        <button class="btn-cancel" on:click={handleClose}>取消</button>
        <button class="btn-confirm" on:click={handleConfirm}>
          <slot name="action">确定</slot>
        </button>
      </footer>
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .modal {
    width: 480px;
    max-width: 90vw;
    background: white;
    border-radius: 12px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  }

  .modal-header {
    padding: 20px 24px;
    border-bottom: 1px solid #e2e8f0;
  }

  .modal-title {
    font-size: 18px;
    font-weight: 600;
    color: #1e293b;
  }

  .modal-content {
    padding: 24px;
  }

  .modal-footer {
    padding: 16px 24px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    gap: 12px;
    justify-content: flex-end;
  }

  .btn-cancel {
    padding: 8px 16px;
    border: 1px solid #e2e8f0;
    background: white;
    border-radius: 6px;
    font-size: 14px;
    cursor: pointer;
    color: #475569;
  }

  .btn-cancel:hover {
    background: #f8fafc;
  }

  .btn-confirm {
    padding: 8px 16px;
    border: none;
    background: #3b82f6;
    border-radius: 6px;
    font-size: 14px;
    cursor: pointer;
    color: white;
  }

  .btn-confirm:hover {
    background: #2563eb;
  }
</style>
