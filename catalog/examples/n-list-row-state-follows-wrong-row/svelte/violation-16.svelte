<!-- VIOLATION 16 of n-list-row-state-follows-wrong-row (svelte) — the re-align pass reads the saved notes back by position.
     The notes are held by id, which is right. The save and the restore disagree
     about what identifies a row, so the note lands against whatever took
     Apple's place. -->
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
      const saved = previous.map((it) => notes[it.id] ?? '');             // out, in order
      notes = Object.fromEntries(next.map((it, i) => [it.id, saved[i]])); // back, by position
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
