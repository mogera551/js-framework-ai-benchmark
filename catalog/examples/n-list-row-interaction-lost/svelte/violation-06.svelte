<!-- VIOLATION 06 of n-list-row-interaction-lost (svelte) — the key records whether the list is currently even or odd.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const parity = $derived(items.length % 2 === 0 ? 'even' : 'odd');
</script>

  <ul>
    {#each items as item (`${item.id}-${parity}`)}
      <li><input data-field data-for={item.id} data-variant="06" /></li>
    {/each}
  </ul>
