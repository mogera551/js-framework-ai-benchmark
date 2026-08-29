<!-- NOT A DELIVERABLE. The negative control for t-open-tab in svelte: the
     effect that loads a tab s contents has no cleanup, so an answer for a tab
     that is no longer open is written into the panel anyway. That is
     n-late-response-writes-to-gone-view exactly. -->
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
    text = '';
    state = 'loading';
    loadTab(id).then((contents) => {
      text = contents;
      state = 'ready';
    });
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
