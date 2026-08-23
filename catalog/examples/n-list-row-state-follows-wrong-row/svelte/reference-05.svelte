<!-- REFERENCE 05 of n-list-row-state-follows-wrong-row (svelte) — the note lives in the DOM node Svelte keeps at that position.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
  import RowBare from './RowBare.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

<ul>
  {#each items as item (item.id)}
      <RowBare label={item.label} />
    {/each}
</ul>
