<!-- The reference implementation of t-stock-list for svelte: the current API,
     runes and plain event attributes. -->
<script lang="ts">
  import { add, remove, rename, shown, toggle, type Filter, type Item } from './stock';

  let items = $state<Item[]>([]);
  let name = $state('');
  let count = $state('');
  let filter = $state<Filter>('all');

  const visible = $derived(shown(items, filter));

  const writeName = (e: Event) => { name = (e.target as HTMLInputElement).value; };
  const writeCount = (e: Event) => { count = (e.target as HTMLInputElement).value; };
  const put = () => { items = add(items, name, Number(count)); };
</script>

<div data-app>
  <input data-new-name value={name} oninput={writeName} />
  <input data-new-count value={count} oninput={writeCount} />
  <button data-add onclick={put}>Add</button>
  <button data-filter-all onclick={() => (filter = 'all')}>All</button>
  <button data-filter-in onclick={() => (filter = 'in')}>In stock</button>
  <button data-filter-out onclick={() => (filter = 'out')}>Out of stock</button>
  <ul>
    {#each visible as item (item.id)}
      <li data-row>
        <span data-name>{item.name}</span>
        <span data-count>{item.count}</span>
        {#if item.inStock}<span data-in-stock>in stock</span>{/if}
        <button data-rename onclick={() => (items = rename(items, item.id, name))}>Rename</button>
        <button data-toggle onclick={() => (items = toggle(items, item.id))}>Toggle</button>
        <button data-remove onclick={() => (items = remove(items, item.id))}>Take off</button>
      </li>
    {/each}
  </ul>
</div>
