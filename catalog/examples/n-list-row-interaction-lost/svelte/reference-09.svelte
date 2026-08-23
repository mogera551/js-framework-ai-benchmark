<!-- REFERENCE 09 of n-list-row-interaction-lost (svelte) — the row component object is rebuilt whenever the list changes.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it. -->
<script lang="ts">
  import { makeRow } from './_rows.svelte';
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const Row = makeRow();
</script>

  <ul>
    {#each items as item (item.id)}
      <Row id={item.id} />
    {/each}
  </ul>
