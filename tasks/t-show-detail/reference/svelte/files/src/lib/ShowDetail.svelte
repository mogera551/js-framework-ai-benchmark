<!-- The reference implementation of t-show-detail for svelte.
     The rows are identified by the item's own id (keyed on item.id), so a row that is open
     stays with its item however the list is filtered or an item is marked done. -->
<script lang="ts">
  import { ITEMS, type Item, type Which } from './items';
  import Row from './Row.svelte';

  let items = $state<Item[]>(ITEMS);
  let which = $state<Which>('all');

  const shown = $derived(items.filter((it) => which === 'all' || (which === 'done') === it.done));

  const toggle = (id: string) => {
    items = items.map((it) => (it.id === id ? { ...it, done: !it.done } : it));
  };
</script>

<div data-app>
  {#each ['all', 'active', 'done'] as Which[] as id (id)}
    <button data-filter data-filter-id={id} onclick={() => (which = id)}>{id}</button>
  {/each}
  <ul>
    {#each shown as item, i (item.id)}
      <Row {item} ontoggle={() => toggle(item.id)} />
    {/each}
  </ul>
</div>
