<!-- REFERENCE 11 of n-list-row-state-follows-wrong-row (svelte) — the key is the index dressed up as a string.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
  import NoteRow from './NoteRow.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

<ul>
  {#each items as item (`row-${item.id}`)}
      <NoteRow label={item.label} />
    {/each}
</ul>
