<!-- REFERENCE 08 of n-list-row-interaction-lost (svelte) — the row type alternates between two components that render the same thing.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it. -->
<script lang="ts">
  import RowEven from './RowEven.svelte';
  import RowOdd from './RowOdd.svelte';
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item (item.id)}
      <RowEven id={item.id} />
    {/each}
  </ul>
