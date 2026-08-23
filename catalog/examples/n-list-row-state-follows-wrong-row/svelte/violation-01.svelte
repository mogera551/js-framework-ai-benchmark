<!-- VIOLATION 01 of n-list-row-state-follows-wrong-row (svelte) — the key is the array index.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import NoteRow from './NoteRow.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

<ul>
  {#each items as item, i (i)}
      <NoteRow label={item.label} />
    {/each}
</ul>
