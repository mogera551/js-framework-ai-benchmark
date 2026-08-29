<!-- VIOLATION 15 of n-list-row-interaction-lost (svelte) — the row keeps its identity and the field inside it does not.
     The change throws the field that was holding the focus away and builds a
     new one, so the interaction it was holding goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item, i (item.id)}
      <!-- the row is keyed right; the field inside it is keyed on where the row sits -->
      <li>{#key i}<input data-field data-for={item.id} data-variant="15" />{/key}</li>
    {/each}
  </ul>
