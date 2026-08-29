<!-- The starting tree of t-double-all for svelte - NOT the reference.
     §4.1 puts an L4 task on an existing codebase and asks for a requirement to
     be added to it. This is that codebase: the list and its by-one control,
     with no way to double. -->
<script lang="ts">
  type Row = { id: number; name: string; qty: number };

  let rows = $state<Row[]>([]);
  let fresh = $state('');
  let nextId = 1;

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };

  const bump = (id: number) => {
    rows = rows.map((r) => (r.id === id ? { ...r, qty: r.qty + 1 } : r));
  };

  const add = () => {
    if (!fresh.trim()) return;
    rows = [...rows, { id: nextId++, name: fresh, qty: 0 }];
    fresh = '';
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={add}>Add</button>
  <ul>
    {#each rows as row (row.id)}
      <li data-row>
        <span data-name>{row.name}</span>
        <span data-qty>{row.qty}</span>
        <button data-one onclick={() => bump(row.id)}>+1</button>
      </li>
    {/each}
  </ul>
</div>
