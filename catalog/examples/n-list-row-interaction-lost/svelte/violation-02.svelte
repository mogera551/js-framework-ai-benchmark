<!-- VIOLATION 02 of n-list-row-interaction-lost (svelte) — the key is the index, so the row at a position is reused for another item.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item, i (i)}
      <li><input data-field data-for={item.id} data-variant="02" /></li>
    {/each}
  </ul>
