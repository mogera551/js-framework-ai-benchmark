<!-- VIOLATION 13 of n-list-row-state-follows-wrong-row (svelte) — the notes arrive through a context that is read by index.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
  import { setContext } from 'svelte';
  import RowInject from './RowInject.svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  let byPosition = $state<string[]>([]);
  setContext('notes', {
    read: (where: { index: number; id: string }) => byPosition[where.index] ?? '',
    write: (where: { index: number; id: string }, value: string) => {
      byPosition[where.index] = value;
    },
  });
</script>

<ul>
  {#each items as item, i (item.id)}
      <RowInject label={item.label} index={i} id={item.id} />
    {/each}
</ul>
