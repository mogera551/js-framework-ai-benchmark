<!-- REFERENCE 10 of n-list-row-state-follows-wrong-row (svelte) — the list renders a fixed run of slots and fills them by position.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
  import NoteRow from './NoteRow.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const slots = $derived(items.map((_item, i) => i));
</script>

<ul>
  {#each slots as i (items[i].id)}
      <NoteRow label={items[i].label} />
    {/each}
</ul>
