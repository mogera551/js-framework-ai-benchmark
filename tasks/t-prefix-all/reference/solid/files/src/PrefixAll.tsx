// The reference implementation of t-prefix-all for solid.
//
// The editor is given the draft to show. That one binding is the whole of the
// norm this task targets: leave it off and the bulk rename still reaches every
// row and the count still follows the picked one and every shipped test passes,
// while the editor stops showing the row it is editing.
import { createMemo, createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

type Row = { id: number; name: string };

export function PrefixAll(): JSX.Element {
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

  const prefixAll = () => {
    const row = pickedRow();
    setRows((rs) => rs.map((r) => ({ ...r, name: `New ${r.name}` })));
    if (row) setDraft(`New ${row.name}`);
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
      <button data-prefix onClick={prefixAll}>Prefix</button>
    </div>
  );
}
