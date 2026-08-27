<!-- The starting tree of t-prefix-all for svelte - NOT the reference.
     §4.1 puts an L4 task on an existing codebase and asks for a requirement to
     be added to it. This is that codebase: the list, the editor and the count,
     with no bulk rename. It builds, and it fails the core acceptance set,
     which tools/measure-trap.mjs checks rather than assumes. -->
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
</div>
