<!-- NOT A DELIVERABLE. The negative control for t-show-detail in svelte: the rows
     are identified by their POSITION (keyed on i) and nothing else is changed. The
     framework is told the row at that position is the same row it was, so it keeps
     the row component and hands it a different item. What was open moves to
     whatever ends up at that position. That is
     n-list-row-state-follows-wrong-row exactly. -->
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
    {#each shown as item, i (i)}
      <Row {item} ontoggle={() => toggle(item.id)} />
    {/each}
  </ul>
</div>
