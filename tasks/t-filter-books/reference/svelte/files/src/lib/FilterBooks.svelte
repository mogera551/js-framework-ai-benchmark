<!-- The reference implementation of t-filter-books for svelte.
     Every question the page asks is numbered, ONCE, for the whole page. An
     answer is written down only if it is the answer to the latest question the
     PAGE asked — not the latest question its own control asked. -->
<script lang="ts">
  import { fetchBooks, type Category, type Order } from './api';

  const CATEGORIES: Category[] = ['all', 'fiction', 'poetry'];
  const ORDERS: Order[] = ['title', 'year'];

  let category = $state<Category>('all');
  let order = $state<Order>('title');
  let showing = $state('');
  let status = $state('fetching');
  let titles = $state<string[]>([]);
  let asked = 0;

  const load = (nextCategory: Category, nextOrder: Order) => {
    category = nextCategory;
    order = nextOrder;
    asked += 1;
    const mine = asked;
    status = 'fetching';
    void fetchBooks(nextCategory, nextOrder).then((found) => {
      if (mine !== asked) return;
      titles = found;
      showing = `${nextCategory} by ${nextOrder}`;
      status = 'ready';
    });
  };

  $effect(() => { load('all', 'title'); });
</script>

<div data-app>
  {#each CATEGORIES as c (c)}
    <button data-category data-value={c} onclick={() => load(c, order)}>{c}</button>
  {/each}
  {#each ORDERS as o (o)}
    <button data-order data-value={o} onclick={() => load(category, o)}>{o}</button>
  {/each}
  <span data-showing>{showing}</span>
  <span data-status>{status}</span>
  <ul>
    {#each titles as title (title)}
      <li data-title>{title}</li>
    {/each}
  </ul>
</div>
