<!-- VIOLATION 02 of n-list-row-state-follows-wrong-row (svelte) — there is no key at all, so Svelte falls back to position.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import NoteRow from './NoteRow.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();
</script>

<ul>
  {#each items as item}
      <NoteRow label={item.label} />
    {/each}
</ul>
