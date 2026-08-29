<!-- The reference implementation of t-prefix-all for svelte.
     The editor is given the draft to show. That one binding is the whole of the
     norm this task targets: leave it off and the bulk rename still reaches every
     row and the count still follows the picked one and every shipped test passes,
     while the editor stops showing the row it is editing. -->
<script lang="ts">
  type Row = { id: number; name: string };

  let rows = $state<Row[]>([]);
  let picked = $state<number | null>(null);
  let draft = $state('');
  let fresh = $state('');
  let nextId = 1;

  const pickedRow = $derived(rows.find((r) => r.id === picked) ?? null);

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };
  const writeDraft = (e: Event) => { draft = (e.target as HTMLInputElement).value; };

  const add = () => {
    if (!fresh.trim()) return;
    rows = [...rows, { id: nextId++, name: fresh }];
    fresh = '';
  };

  const pick = (row: Row) => {
    picked = row.id;
    draft = row.name;
  };

  const save = () => {
    const id = picked;
    if (id === null) return;
    rows = rows.map((r) => (r.id === id ? { ...r, name: draft } : r));
  };

  const prefixAll = () => {
    const row = pickedRow;
    rows = rows.map((r) => ({ ...r, name: `New ${r.name}` }));
    if (row) draft = `New ${row.name}`;
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={add}>Add</button>
  <ul>
    {#each rows as row (row.id)}
      <li data-row><button data-pick onclick={() => pick(row)}>{row.name}</button></li>
    {/each}
  </ul>
  <input data-editor value={draft} oninput={writeDraft} />
  <span data-count>{pickedRow ? pickedRow.name.length : 0}</span>
  <button data-save onclick={save}>Save</button>
  <button data-prefix onclick={prefixAll}>Prefix</button>
</div>
