<!-- VIOLATION 05 of n-list-row-interaction-lost (svelte) — the key is scoped to whatever is first in the list.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item (`${item.id}-under-${items[0].id}`)}
      <li><input data-field data-for={item.id} data-variant="05" /></li>
    {/each}
  </ul>
