<!-- The reference implementation of t-note-list for svelte.

     The note is held by id rather than by position, and the each block is keyed
     by id, which is what makes assertions 3 and 4 pass. -->
<script lang="ts">
  type Item = { id: string; label: string };

  // The note belongs to the item it was written against.
  let items = $state<Item[]>([
    { id: 'a', label: 'Apple' },
    { id: 'b', label: 'Banana' },
    { id: 'c', label: 'Cherry' },
  ]);
  let notes = $state<Record<string, string>>({});

  const reverse = () => { items = [...items].reverse(); };
  const remove = (id: string) => { items = items.filter((i) => i.id !== id); };
  const write = (id: string, e: Event) => {
    notes = { ...notes, [id]: (e.target as HTMLInputElement).value };
  };
</script>

<div data-app>
  <button data-reorder onclick={reverse}>Reverse</button>
  <ul>
    {#each items as item (item.id)}
      <li data-row data-row-id={item.id}>
        <span data-label>{item.label}</span>
        <input data-note value={notes[item.id] ?? ''} oninput={(e) => write(item.id, e)} />
        <button data-remove data-remove-id={item.id} onclick={() => remove(item.id)}>Remove</button>
      </li>
    {/each}
  </ul>
</div>
