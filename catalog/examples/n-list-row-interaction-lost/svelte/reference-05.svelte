<!-- REFERENCE 05 of n-list-row-interaction-lost (svelte) — the key is scoped to whatever is first in the list.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item (item.id)}
      <li><input data-field data-for={item.id} data-variant="05" /></li>
    {/each}
  </ul>
