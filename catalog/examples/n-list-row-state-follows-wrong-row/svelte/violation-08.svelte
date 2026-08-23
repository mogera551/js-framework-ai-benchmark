<!-- VIOLATION 08 of n-list-row-state-follows-wrong-row (svelte) — the notes are in a table outside the component, indexed by position.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import RowGiven from './RowGiven.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const notes: string[] = [];

  let bump = $state(0);

  // The counter is read so that writing a note re-runs this; the store it reads
  // from is a plain one that notifies nobody. It is read through a function
  // rather than a comma expression in the markup because the markup is
  // type-checked too, and a comma expression there is both a parse error and a
  // "left side is unused" error — neither of which is about this norm.
  const noteAt = (index: number) => { void bump; return notes[index] ?? ''; };
</script>

<ul>
  {#each items as item, i (item.id)}
      <RowGiven
        label={item.label}
        note={noteAt(i)}
        onNote={(value) => { notes[i] = value; bump += 1; }}
      />
    {/each}
</ul>
