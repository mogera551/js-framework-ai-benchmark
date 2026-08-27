<!-- The reference implementation of t-undo-rename for svelte.
     The editor is given the draft to show. That one binding is the whole of the
     norm this task targets: leave it off and Undo still puts the right name
     back into the row and every shipped test passes, while the editor stops
     showing what Undo did. -->
<script lang="ts">
  type Row = { id: number; name: string };

  let rows = $state<Row[]>([]);
  let picked = $state<number | null>(null);
  let draft = $state('');
  let fresh = $state('');
  let past = $state<Record<number, string[]>>({});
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
    const row = pickedRow;
    if (id === null || !row) return;
    past = { ...past, [id]: [...(past[id] ?? []), row.name] };
    rows = rows.map((r) => (r.id === id ? { ...r, name: draft } : r));
  };

  const undo = () => {
    const id = picked;
    if (id === null) return;
    const stack = past[id] ?? [];
    if (stack.length === 0) return;
    const back = stack[stack.length - 1];
    past = { ...past, [id]: stack.slice(0, -1) };
    rows = rows.map((r) => (r.id === id ? { ...r, name: back } : r));
    draft = back;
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
  <button data-undo onclick={undo}>Undo</button>
</div>
