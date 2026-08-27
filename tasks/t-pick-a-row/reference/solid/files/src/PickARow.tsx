// The reference implementation of t-pick-a-row for solid.
//
// The editor is given the draft to show. That one prop is the whole of the norm
// this task targets: leave it off and the component still knows which row is
// picked and what it is called, so the count follows and every shipped test
// passes, while the editor stops showing the row that was picked.
import { createMemo, createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

type Row = { id: number; name: string };

export function PickARow(): JSX.Element {
  const [rows, setRows] = createSignal<Row[]>([]);
  const [picked, setPicked] = createSignal<number | null>(null);
  const [draft, setDraft] = createSignal('');
  const [fresh, setFresh] = createSignal('');
  let nextId = 1;

  const pickedRow = createMemo(() => rows().find((r) => r.id === picked()) ?? null);

  const add = () => {
    if (!fresh().trim()) return;
    setRows((rs) => [...rs, { id: nextId++, name: fresh() }]);
    setFresh('');
  };

  const pick = (row: Row) => {
    setPicked(row.id);
    setDraft(row.name);
  };

  const save = () => {
    const id = picked();
    if (id === null) return;
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, name: draft() } : r)));
  };

  const remove = () => {
    const id = picked();
    if (id === null) return;
    setRows((rs) => rs.filter((r) => r.id !== id));
    setPicked(null);
    setDraft('');
  };

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={add}>Add</button>
      <ul>
        <For each={rows()}>{(row) => (
          <li data-row><button data-pick onClick={() => pick(row)}>{row.name}</button></li>
        )}</For>
      </ul>
      <input data-editor value={draft()} onInput={(e) => setDraft(e.currentTarget.value)} />
      <span data-count>{pickedRow() ? pickedRow()!.name.length : 0}</span>
      <button data-save onClick={save}>Save</button>
      <button data-remove onClick={remove}>Remove</button>
    </div>
  );
}
