<!-- REFERENCE 14 of n-list-row-interaction-lost (svelte) — the key is the index dressed up as a string.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item (`row-${item.id}`)}
      <li><input data-field data-for={item.id} data-variant="14" /></li>
    {/each}
  </ul>
