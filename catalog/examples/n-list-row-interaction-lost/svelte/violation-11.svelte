<!-- VIOLATION 11 of n-list-row-interaction-lost (svelte) — the list is rendered from one of two branches chosen by its length.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  {#if items.length > 2}
    <section>
      <ul>
        {#each items as item (item.id)}
          <li><input data-field data-for={item.id} data-variant="11" /></li>
        {/each}
      </ul>
    </section>
  {:else}
    <ul>
      {#each items as item (item.id)}
        <li><input data-field data-for={item.id} data-variant="11" /></li>
      {/each}
    </ul>
  {/if}
