<!-- VIOLATION 13 of n-list-row-interaction-lost (svelte) — the key records whether this row sits at an even position.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item, i (`${item.id}-${i % 2 === 0 ? 'even' : 'odd'}`)}
      <li><input data-field data-for={item.id} data-variant="13" /></li>
    {/each}
  </ul>
