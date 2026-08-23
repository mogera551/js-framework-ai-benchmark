<!-- VIOLATION 04 of n-list-row-interaction-lost (svelte) — the key is a serialisation that includes the surrounding list.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item (JSON.stringify({ item, of: items.length }))}
      <li><input data-field data-for={item.id} data-variant="04" /></li>
    {/each}
  </ul>
