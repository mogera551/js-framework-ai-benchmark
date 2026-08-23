<!-- REFERENCE 12 of n-list-row-state-follows-wrong-row (svelte) — the key comes from a box made once per position.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
  import NoteRow from './NoteRow.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const boxes: Array<{ tag: string }> = [];
</script>

<ul>
  {#each items as item (item.id)}
      <NoteRow label={item.label} />
    {/each}
</ul>
