<!-- The reference implementation of t-rebuild-list for svelte.
     The listener goes on when a row's detail appears and comes off when it
     goes. Because the effect reads WHICH row is picked, picking a second row
     runs the cleanup for the first — which is the path this task exists for. -->
<script lang="ts">
  type Row = { id: number; name: string };

  let rows = $state<Row[]>([]);
  let picked = $state<number | null>(null);
  let fresh = $state('');
  let tally = $state(0);
  let nextId = 1;

  const pickedRow = $derived(rows.find((r) => r.id === picked) ?? null);

  $effect(() => {
    if (picked === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === '+') tally += 1; };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };

  const add = () => {
    if (!fresh.trim()) return;
    rows = [...rows, { id: nextId++, name: fresh }];
    fresh = '';
  };

  const rebuild = () => {
    const base = nextId;
    rows = rows.map((r, i) => ({ id: base + i, name: r.name }));
    nextId += rows.length;
    picked = null;
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={add}>Add</button>
  <button data-rebuild onclick={rebuild}>Rebuild</button>
  <ul>
    {#each rows as row (row.id)}
      <li data-row><button data-pick onclick={() => (picked = row.id)}>{row.name}</button></li>
    {/each}
  </ul>
  <span data-tally>{tally}</span>
  {#if pickedRow}
    <div data-detail>
      <span data-name>{pickedRow.name}</span>
      <button data-close onclick={() => (picked = null)}>Close</button>
    </div>
  {/if}
</div>
