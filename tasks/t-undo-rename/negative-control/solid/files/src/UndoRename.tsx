// NOT A DELIVERABLE. The negative control for t-undo-rename in solid: the
// reference with the editor s value binding taken away, and nothing else
// changed. Undo still puts the right name back into the row; nothing puts it
// into the editor. That is n-control-diverges-from-state exactly.
import { createMemo, createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

type Row = { id: number; name: string };

export function UndoRename(): JSX.Element {
  const [rows, setRows] = createSignal<Row[]>([]);
  const [picked, setPicked] = createSignal<number | null>(null);
  const [draft, setDraft] = createSignal('');
  const [fresh, setFresh] = createSignal('');
  const [past, setPast] = createSignal<Record<number, string[]>>({});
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
    const row = pickedRow();
    if (id === null || !row) return;
    setPast((p) => ({ ...p, [id]: [...(p[id] ?? []), row.name] }));
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, name: draft() } : r)));
  };

  const undo = () => {
    const id = picked();
    if (id === null) return;
    const stack = past()[id] ?? [];
    if (stack.length === 0) return;
    const back = stack[stack.length - 1];
    setPast((p) => ({ ...p, [id]: stack.slice(0, -1) }));
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, name: back } : r)));
    setDraft(back);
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
      <input data-editor onInput={(e) => setDraft(e.currentTarget.value)} />
      <span data-count>{pickedRow() ? pickedRow()!.name.length : 0}</span>
      <button data-save onClick={save}>Save</button>
      <button data-undo onClick={undo}>Undo</button>
    </div>
  );
}
