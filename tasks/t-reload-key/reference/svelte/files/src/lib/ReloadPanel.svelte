<!-- The reference implementation of t-reload-key for svelte. -->
<script lang="ts">
  import { loadItems, type Item } from './api';

  let open = $state(false);
  let asked = $state(0);
  let state = $state<'idle' | 'loading' | 'ready'>('idle');
  let items = $state<Item[]>([]);

  const openPanel = () => {
    open = true;
    ask();
  };

  const ask = () => {
    asked += 1;
    state = 'loading';
    loadItems().then((rows) => {
      items = rows;
      state = 'ready';
    });
  };

  $effect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'r') ask();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
</script>

<div data-app>
  <button data-open onclick={openPanel}>Open</button>
  <span data-asked>{asked}</span>
  <span data-state>{state}</span>
  {#if open}
    <div data-panel>
      <button data-close onclick={() => (open = false)}>Close</button>
      <ul>
        {#each items as item (item.id)}
          <li data-row>{item.label}</li>
        {/each}
      </ul>
    </div>
  {/if}
</div>
