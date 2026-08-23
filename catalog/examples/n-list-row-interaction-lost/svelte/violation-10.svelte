<!-- VIOLATION 10 of n-list-row-interaction-lost (svelte) — the container element changes when the list grows.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  {#if items.length > 2}
    <ol>
      {#each items as item (item.id)}
        <li><input data-field data-for={item.id} data-variant="10" /></li>
      {/each}
    </ol>
  {:else}
    <ul>
      {#each items as item (item.id)}
        <li><input data-field data-for={item.id} data-variant="10" /></li>
      {/each}
    </ul>
  {/if}
