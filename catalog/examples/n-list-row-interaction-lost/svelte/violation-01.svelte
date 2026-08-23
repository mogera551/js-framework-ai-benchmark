<!-- VIOLATION 01 of n-list-row-interaction-lost (svelte) — the key mixes in the length of the list.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item (`${item.id}-${items.length}`)}
      <li><input data-field data-for={item.id} data-variant="01" /></li>
    {/each}
  </ul>
