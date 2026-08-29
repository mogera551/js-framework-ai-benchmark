<!-- VIOLATION 12 of n-list-row-state-follows-wrong-row (svelte) — the key comes from a box made once per position.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import NoteRow from './NoteRow.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const boxes: Array<{ tag: string }> = [];

  const boxFor = (i: number) => (boxes[i] ??= { tag: `box-${i}` }).tag;
</script>

<ul>
  {#each items as item, i (boxFor(i))}
      <NoteRow label={item.label} />
    {/each}
</ul>
