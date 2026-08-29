<!-- The reference implementation of t-mark-done for svelte.
     A row is identified by its item's own id, and that id is not touched when the
     list changes. Marking one item done re-sorts the list and moves nodes; it does
     not rebuild them, so a note somebody is part-way through writing is still
     there, with the caret where they left it. -->
<script lang="ts">
  import { ITEMS, sorted, type Item } from './items';

  let items = $state<Item[]>(sorted(ITEMS));

  const toggle = (id: string) => {
    const next = items.map((it) => (it.id === id ? { ...it, done: !it.done } : it));
    items = sorted(next);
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
