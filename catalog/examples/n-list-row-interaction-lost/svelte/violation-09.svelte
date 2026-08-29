<!-- VIOLATION 09 of n-list-row-interaction-lost (svelte) — the row component object is rebuilt whenever the list changes.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
  import { makeRow } from './_rows.svelte';
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  // A fresh wrapper object every time the list changes, so Svelte treats
  // each row as a different kind of thing and rebuilds it.
  const Row = $derived.by(() => {
    void items;
    return makeRow();
  });
</script>

  <ul>
    {#each items as item (item.id)}
      <Row id={item.id} />
    {/each}
  </ul>
