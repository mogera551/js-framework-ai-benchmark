<!-- VIOLATION 07 of n-list-row-state-follows-wrong-row (svelte) — the parent keeps the notes in a record keyed by the index.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import RowGiven from './RowGiven.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  let notes = $state<Record<number, string>>({});
</script>

<ul>
  {#each items as item, i (item.id)}
      <RowGiven
        label={item.label}
        note={notes[i] ?? ''}
        onNote={(value) => { notes = { ...notes, [i]: value }; }}
      />
    {/each}
</ul>
