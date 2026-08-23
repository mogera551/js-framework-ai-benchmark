<!-- VIOLATION 08 of n-list-row-interaction-lost (svelte) — the row type alternates between two components that render the same thing.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  import RowEven from './RowEven.svelte';
  import RowOdd from './RowOdd.svelte';
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const Row = $derived(items.length % 2 === 0 ? RowEven : RowOdd);
</script>

  <ul>
    {#each items as item (item.id)}
      <Row id={item.id} />
    {/each}
  </ul>
