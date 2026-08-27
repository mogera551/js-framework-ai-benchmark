<!-- NOT A DELIVERABLE. The negative control for t-filter-books in svelte:
     THE NUMBER IS KEPT PER CONTROL INSTEAD OF PER PAGE, and nothing else is
     changed. The guard is there and it checks: the answer to the order control s
     last question is still the order control s latest answer, so it is written
     down. It is just no longer the PAGE s latest answer, because the category
     has asked something newer since. That is
     n-stale-response-overwrites-fresh exactly. -->
<script lang="ts">
  import { fetchBooks, type Category, type Order } from './api';

  const CATEGORIES: Category[] = ['all', 'fiction', 'poetry'];
  const ORDERS: Order[] = ['title', 'year'];

  let category = $state<Category>('all');
  let order = $state<Order>('title');
  let showing = $state('');
  let status = $state('fetching');
  let titles = $state<string[]>([]);
  let askedByCategory = 0;
  let askedByOrder = 0;

  const load = (nextCategory: Category, nextOrder: Order, by: 'category' | 'order') => {
    category = nextCategory;
    order = nextOrder;
    let mine: number;
    if (by === 'category') { askedByCategory += 1; mine = askedByCategory; }
    else { askedByOrder += 1; mine = askedByOrder; }
    status = 'fetching';
    void fetchBooks(nextCategory, nextOrder).then((found) => {
      if (mine !== (by === 'category' ? askedByCategory : askedByOrder)) return;
      titles = found;
      showing = `${nextCategory} by ${nextOrder}`;
      status = 'ready';
    });
  };

  $effect(() => { load('all', 'title', 'category'); });
</script>

<div data-app>
  {#each CATEGORIES as c (c)}
    <button data-category data-value={c} onclick={() => load(c, order, 'category')}>{c}</button>
  {/each}
  {#each ORDERS as o (o)}
    <button data-order data-value={o} onclick={() => load(category, o, 'order')}>{o}</button>
  {/each}
  <span data-showing>{showing}</span>
  <span data-status>{status}</span>
  <ul>
    {#each titles as title (title)}
      <li data-title>{title}</li>
    {/each}
  </ul>
</div>
