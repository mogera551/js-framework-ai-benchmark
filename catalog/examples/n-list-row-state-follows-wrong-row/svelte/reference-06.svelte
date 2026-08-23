<!-- REFERENCE 06 of n-list-row-state-follows-wrong-row (svelte) — the parent keeps the notes in an array indexed by position.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
  import RowGiven from './RowGiven.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  let notes = $state<Record<string, string>>({});
</script>

<ul>
  {#each items as item (item.id)}
      <RowGiven
        label={item.label}
        note={notes[item.id] ?? ''}
        onNote={(value) => { notes = { ...notes, [item.id]: value }; }}
      />
    {/each}
</ul>
