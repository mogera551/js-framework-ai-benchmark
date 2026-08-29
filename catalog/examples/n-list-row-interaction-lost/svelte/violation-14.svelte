<!-- VIOLATION 14 of n-list-row-interaction-lost (svelte) — the key is the index dressed up as a string.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item, i (`row-${i.toString(36)}`)}
      <li><input data-field data-for={item.id} data-variant="14" /></li>
    {/each}
  </ul>
