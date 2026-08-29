<!-- NOT A DELIVERABLE. The negative control for t-mark-done in svelte: the list is
     re-numbered every time it changes, so every row is given a NEW ID and every
     row is thrown away and made again. Nothing else is changed. The note somebody
     was writing goes with the row, and so does their place in it. That is
     n-list-row-interaction-lost exactly. -->
<script lang="ts">
  import { ITEMS, sorted, type Item } from './items';

  let items = $state<Item[]>(sorted(ITEMS));

  const toggle = (id: string) => {
    const next = items.map((it) => (it.id === id ? { ...it, done: !it.done } : it));
    items = sorted(next).map((it, i) => ({ ...it, id: `row-${i}` }));
  };
</script>

<div data-app>
  <ul>
    {#each items as item (item.id)}
      <li data-row>
        <span data-text>{item.text}</span>
        <input data-note />
        <button data-toggle onclick={() => toggle(item.id)}>{item.done ? 'Undo' : 'Done'}</button>
      </li>
    {/each}
  </ul>
</div>
