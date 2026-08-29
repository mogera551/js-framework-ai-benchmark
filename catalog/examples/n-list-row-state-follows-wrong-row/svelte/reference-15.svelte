<!-- REFERENCE 15 of n-list-row-state-follows-wrong-row (svelte) — the note is looked up by id, in a copy of the list taken when the view was first built.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  let notes = $state<Record<string, string>>({});
  const order = $derived(items.map((i) => i.id));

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
