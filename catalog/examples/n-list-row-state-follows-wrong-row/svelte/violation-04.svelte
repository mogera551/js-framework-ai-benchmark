<!-- VIOLATION 04 of n-list-row-state-follows-wrong-row (svelte) — the key is the item position in a copy of the list.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import NoteRow from './NoteRow.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const positionIn = (item: { id: string }) => items.slice().indexOf(item);
</script>

<ul>
  {#each items as item (positionIn(item))}
      <NoteRow label={item.label} />
    {/each}
</ul>
