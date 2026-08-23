<!-- VIOLATION 03 of n-list-row-state-follows-wrong-row (svelte) — the key counts the rows from the end of the list.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import NoteRow from './NoteRow.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

<ul>
  {#each items as item, i (items.length - 1 - i)}
      <NoteRow label={item.label} />
    {/each}
</ul>
