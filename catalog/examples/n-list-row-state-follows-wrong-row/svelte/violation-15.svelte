<!-- VIOLATION 15 of n-list-row-state-follows-wrong-row (svelte) — the note is looked up by id, in a copy of the list taken when the view was first built.
     The note written against Apple ends up shown against whatever item took
     Apple's place in the list. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  let notes = $state<Record<string, string>>({});
  // The identity is right — a note belongs to an id. What is stale is the map
  // from a POSITION to an id, which was taken once and never taken again.
  const order = items.map((i) => i.id);

  const write = (i: number, e: Event) => {
    notes = { ...notes, [order[i]]: (e.target as HTMLInputElement).value };
  };
</script>

<ul>
  {#each items as item, i (item.id)}
    <li>
      <span data-label>{item.label}</span>
      <input data-note value={notes[order[i]] ?? ''} oninput={(e) => write(i, e)} />
    </li>
  {/each}
</ul>
