<!-- REFERENCE 04 of n-list-row-state-follows-wrong-row (svelte) — the key is the item position in a copy of the list.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
  import NoteRow from './NoteRow.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const positionIn = (item: { id: string }) => items.slice().indexOf(item);
</script>

<ul>
  {#each items as item (item.id)}
      <NoteRow label={item.label} />
    {/each}
</ul>
