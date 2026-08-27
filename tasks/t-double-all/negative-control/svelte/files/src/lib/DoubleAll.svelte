<!-- NOT A DELIVERABLE. The negative control for t-double-all in svelte: every
     addition a doubling makes is computed from the quantity as it stood when
     the press began, so all but the last are discarded. That is
     n-lost-update-from-stale-read exactly. -->
<script lang="ts">
  type Row = { id: number; name: string; qty: number };

  let rows = $state<Row[]>([]);
  let fresh = $state('');
  let nextId = 1;

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };

  const bump = (id: number) => {
    rows = rows.map((r) => (r.id === id ? { ...r, qty: r.qty + 1 } : r));
  };

  const double = () => {
    for (const row of rows) {
      const was = row.qty;
      for (let i = 0; i < was; i++) {
        rows = rows.map((r) => (r.id === row.id ? { ...r, qty: was + 1 } : r));
      }
    }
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
  <button data-double onclick={double}>Double</button>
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
