<!-- VIOLATION 05 of n-list-row-state-follows-wrong-row (svelte) — the note lives in the DOM node Svelte keeps at that position.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import RowBare from './RowBare.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

<ul>
  {#each items as item, i (i)}
      <RowBare label={item.label} />
    {/each}
</ul>
