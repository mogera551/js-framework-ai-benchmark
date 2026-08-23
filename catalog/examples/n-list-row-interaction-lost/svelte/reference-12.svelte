<!-- REFERENCE 12 of n-list-row-interaction-lost (svelte) — a wrapper appears around each row once the list grows.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item (item.id)}
      <li><div class="dense"><input data-field data-for={item.id} data-variant="12" /></div></li>
    {/each}
  </ul>
