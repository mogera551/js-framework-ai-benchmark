<!-- VIOLATION 07 of n-list-row-interaction-lost (svelte) — a key block around the list is rebuilt when the list grows.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#key items.length}
    {#each items as item (item.id)}
      <li><input data-field data-for={item.id} data-variant="07" /></li>
    {/each}
  {/key}
  </ul>
