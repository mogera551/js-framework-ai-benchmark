<!-- VIOLATION 09 of n-list-row-state-follows-wrong-row (svelte) — the notes are in a map keyed by the index.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import RowGiven from './RowGiven.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const notes = new Map<number, string>();

  let bump = $state(0);
</script>

<ul>
  {#each items as item, i (item.id)}
      <RowGiven
        label={item.label}
        note={(bump, notes.get(i) ?? '')}
        onNote={(value) => { notes.set(i, value); bump += 1; }}
      />
    {/each}
</ul>
