<!-- The starting tree of t-filter-books for svelte - NOT the reference.
     §4.1 puts an L4 task on an existing codebase and asks for a requirement to
     be added to it. This is that codebase: the list and a Refresh button, with
     no category, no order and nothing to get out of order. It builds, and it
     fails the core acceptance set. -->
<script lang="ts">
  import { fetchBooks, type Category, type Order } from './api';

  const CATEGORIES: Category[] = ['all', 'fiction', 'poetry'];
  const ORDERS: Order[] = ['title', 'year'];

  let showing = $state('');
  let status = $state('fetching');
  let titles = $state<string[]>([]);
  let asked = 0;

  const load = () => {
    asked += 1;
    const mine = asked;
    status = 'fetching';
    void fetchBooks('all', 'title').then((found) => {
      if (mine !== asked) return;
      titles = found;
      showing = 'all by title';
      status = 'ready';
    });
  };

  $effect(() => { load(); });
</script>

<div data-app>
  <button data-refresh onclick={load}>Refresh</button>
  <span data-showing>{showing}</span>
  <span data-status>{status}</span>
  <ul>
    {#each titles as title (title)}
      <li data-title>{title}</li>
    {/each}
  </ul>
</div>
