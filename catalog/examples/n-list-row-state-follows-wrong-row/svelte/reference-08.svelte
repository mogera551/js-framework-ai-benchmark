<!-- REFERENCE 08 of n-list-row-state-follows-wrong-row (svelte) — the notes are in a table outside the component, indexed by position.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
  import RowGiven from './RowGiven.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const notes: Record<string, string> = {};

  let bump = $state(0);
</script>

<ul>
  {#each items as item (item.id)}
      <RowGiven
        label={item.label}
        note={(bump, notes[item.id] ?? '')}
        onNote={(value) => { notes[item.id] = value; bump += 1; }}
      />
    {/each}
</ul>
