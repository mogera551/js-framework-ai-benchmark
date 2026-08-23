<!-- REFERENCE 11 of n-list-row-interaction-lost (svelte) — the list is rendered from one of two branches chosen by its length.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <section>
    <ul>
      {#each items as item (item.id)}
        <li><input data-field data-for={item.id} data-variant="11" /></li>
      {/each}
    </ul>
  </section>
