<!-- VIOLATION 12 of n-list-row-interaction-lost (svelte) — a wrapper appears around each row once the list grows.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

  <ul>
    {#each items as item (item.id)}
      <li>
        {#if items.length > 2}
          <div class="dense"><input data-field data-for={item.id} data-variant="12" /></div>
        {:else}
          <input data-field data-for={item.id} data-variant="12" />
        {/if}
      </li>
    {/each}
  </ul>
