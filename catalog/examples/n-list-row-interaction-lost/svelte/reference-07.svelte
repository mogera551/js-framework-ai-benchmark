<!-- REFERENCE 07 of n-list-row-interaction-lost (svelte) — a key block around the list is rebuilt when the list grows.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#key 'the list'}
    {#each items as item (item.id)}
      <li><input data-field data-for={item.id} data-variant="07" /></li>
    {/each}
  {/key}
  </ul>
