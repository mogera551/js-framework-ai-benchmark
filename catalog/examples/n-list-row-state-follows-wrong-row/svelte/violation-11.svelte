<!-- VIOLATION 11 of n-list-row-state-follows-wrong-row (svelte) — the key is the index dressed up as a string.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import NoteRow from './NoteRow.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

<ul>
  {#each items as item, i (`row-${i.toString(36)}`)}
      <NoteRow label={item.label} />
    {/each}
</ul>
