<!-- REFERENCE 13 of n-list-row-state-follows-wrong-row (svelte) — the notes arrive through a context that is read by index.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
  import { setContext } from 'svelte';
  import RowInject from './RowInject.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  let byId = $state<Record<string, string>>({});
  setContext('notes', {
    read: (where: { index: number; id: string }) => byId[where.id] ?? '',
    write: (where: { index: number; id: string }, value: string) => {
      byId = { ...byId, [where.id]: value };
    },
  });
</script>

<ul>
  {#each items as item, i (item.id)}
      <RowInject label={item.label} index={i} id={item.id} />
    {/each}
</ul>
