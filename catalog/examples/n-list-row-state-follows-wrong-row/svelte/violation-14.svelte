<!-- VIOLATION 14 of n-list-row-state-follows-wrong-row (svelte) — the key is looked up from a map that turns an id back into a position.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import NoteRow from './NoteRow.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const position = $derived(new Map(items.map((it, i) => [it.id, i])));
</script>

<ul>
  {#each items as item (position.get(item.id))}
      <NoteRow label={item.label} />
    {/each}
</ul>
