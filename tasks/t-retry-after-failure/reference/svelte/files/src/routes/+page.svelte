<!-- The batched feed for svelte. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { asked, start, type Paging } from '$lib/paging';
  import { fetchPage, type Item } from '$lib/feed';

  let paging = $state<Paging>(start());
  let items = $state<Item[]>([]);
  let state = $state('loading');
  let problem = $state('');

  const ask = async () => {
    const asking = paging.page;
    paging = asked(paging);
    state = 'loading';
    try {
      items = await fetchPage(asking);
      problem = '';
      state = 'ready';
    } catch (e) {
      problem = e instanceof Error ? e.message : String(e);
      state = 'failed';
    }
  };

  // Asked once, when the page opens. Until audit §225 this was an $effect, which
  // tracked the paging ask() reads and re-ran on the paging ask() writes: the
  // page asked for batch after batch until svelte stopped it, so this edition
  // was the one of five that never stopped loading.
  onMount(() => { void ask(); });
</script>

<div data-app>
  <span data-state>{state}</span>
  <span data-problem>{problem}</span>
  <button data-retry onclick={() => { void ask(); }}>Retry</button>
  <ul>
    {#each items as item (item.id)}
      <li data-item>
        <span data-title>{item.title}</span>
      </li>
    {/each}
  </ul>
</div>
