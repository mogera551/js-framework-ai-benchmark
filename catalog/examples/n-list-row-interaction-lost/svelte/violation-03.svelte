<!-- VIOLATION 03 of n-list-row-interaction-lost (svelte) — the key counts how many items come before this one.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item (`${item.id}-after${items.indexOf(item)}`)}
      <li><input data-field data-for={item.id} data-variant="03" /></li>
    {/each}
  </ul>
