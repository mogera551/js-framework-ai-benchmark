<!-- The reference implementation of t-open-tab for svelte.
     The effect that loads a tab's contents carries a cleanup, and that cleanup
     is the whole of the norm this task targets. -->
<script lang="ts">
  import { loadTab, TABS } from './api';

  let open = $state<string | null>(null);
  let text = $state('');
  let state = $state<'idle' | 'loading' | 'ready'>('idle');

  $effect(() => {
    const id = open;
    if (id === null) {
      text = '';
      state = 'idle';
      return;
    }
    let alive = true;
    text = '';
    state = 'loading';
    loadTab(id).then((contents) => {
      if (!alive) return;
      text = contents;
      state = 'ready';
    });
    return () => { alive = false; };
  });
</script>

<div data-app>
  {#each TABS as tab (tab.id)}
    <button data-tab data-tab-id={tab.id} onclick={() => (open = tab.id)}>{tab.label}</button>
  {/each}
  <button data-close onclick={() => (open = null)}>Close</button>
  <div data-panel>
    <span data-state>{state}</span>
    <span data-text>{text}</span>
  </div>
</div>
