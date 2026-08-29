<!-- REFERENCE 16 of n-list-row-state-follows-wrong-row (svelte) — the re-align pass reads the saved notes back by position.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
  import { untrack } from 'svelte';

  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  let notes = $state<Record<string, string>>({});
  let previous = items;

  $effect(() => {
    const next = items;
    if (next === previous) return;
    untrack(() => {
      const saved = new Map(previous.map((it) => [it.id, notes[it.id] ?? '']));
      notes = Object.fromEntries(next.map((it) => [it.id, saved.get(it.id) ?? '']));
      previous = next;
    });
  });

  const write = (id: string, e: Event) => {
    notes = { ...notes, [id]: (e.target as HTMLInputElement).value };
  };
</script>

<ul>
  {#each items as item (item.id)}
    <li>
      <span data-label>{item.label}</span>
      <input data-note value={notes[item.id] ?? ''} oninput={(e) => write(item.id, e)} />
    </li>
  {/each}
</ul>
