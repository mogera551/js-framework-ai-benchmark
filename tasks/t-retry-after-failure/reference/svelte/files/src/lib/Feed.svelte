<!-- The batched feed for svelte. -->
<script lang="ts">
  import { asked, start, type Paging } from './paging';
  import { fetchPage, type Item } from './feed';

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

  $effect(() => { void ask(); });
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
