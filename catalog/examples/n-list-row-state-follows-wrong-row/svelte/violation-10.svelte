<!-- VIOLATION 10 of n-list-row-state-follows-wrong-row (svelte) — the list renders a fixed run of slots and fills them by position.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import NoteRow from './NoteRow.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  const slots = $derived(items.map((_item, i) => i));
</script>

<ul>
  {#each slots as i (`slot-${i}`)}
      <NoteRow label={items[i].label} />
    {/each}
</ul>
