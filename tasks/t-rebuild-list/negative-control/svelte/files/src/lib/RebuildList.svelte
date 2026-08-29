<!-- NOT A DELIVERABLE. The negative control for t-rebuild-list in svelte: the
     listener is registered when a row is picked and taken off only when Close
     is pressed. Picking a second row closes the first one's detail without
     anyone pressing Close, so the first detail's handler stays. That is
     n-global-listener-accumulates exactly. -->
<script lang="ts">
  type Row = { id: number; name: string };

  let rows = $state<Row[]>([]);
  let picked = $state<number | null>(null);
  let fresh = $state('');
  let tally = $state(0);
  let nextId = 1;
  let live: ((e: KeyboardEvent) => void) | null = null;

  const pickedRow = $derived(rows.find((r) => r.id === picked) ?? null);

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };

  const pick = (id: number) => {
    const onKey = (e: KeyboardEvent) => { if (e.key === '+') tally += 1; };
    window.addEventListener('keydown', onKey);
    live = onKey;
    picked = id;
  };

  const close = () => {
    if (live) window.removeEventListener('keydown', live);
    live = null;
    picked = null;
  };

  const add = () => {
    if (!fresh.trim()) return;
    rows = [...rows, { id: nextId++, name: fresh }];
    fresh = '';
  };

  const rebuild = () => {
    const base = nextId;
    rows = rows.map((r, i) => ({ id: base + i, name: r.name }));
    nextId += rows.length;
    picked = null;   // and the listener the pick registered stays where it is
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={add}>Add</button>
  <button data-rebuild onclick={rebuild}>Rebuild</button>
  <ul>
    {#each rows as row (row.id)}
      <li data-row><button data-pick onclick={() => pick(row.id)}>{row.name}</button></li>
    {/each}
  </ul>
  <span data-tally>{tally}</span>
  {#if pickedRow}
    <div data-detail>
      <span data-name>{pickedRow.name}</span>
      <button data-close onclick={close}>Close</button>
    </div>
  {/if}
</div>
