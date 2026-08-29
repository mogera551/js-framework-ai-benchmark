// The reference implementation of t-reorder-last for solid.
//
// Reordering adds one at a time, and each addition is expressed against
// whatever the quantity is when it is applied.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

type Row = { id: number; name: string; qty: number };

export function ReorderLast(): JSX.Element {
  const [rows, setRows] = createSignal<Row[]>([]);
  const [fresh, setFresh] = createSignal('');
  const [saved, setSaved] = createSignal(0);
  let nextId = 1;

  const bump = (id: number) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, qty: r.qty + 1 } : r)));
  };

  const save = () => setSaved(rows().reduce((sum, r) => sum + r.qty, 0));

  const reorder = () => {
    for (const row of rows()) {
      for (let i = 0; i < saved(); i++) bump(row.id);
    }
  };

  const add = () => {
    if (!fresh().trim()) return;
    setRows((rs) => [...rs, { id: nextId++, name: fresh(), qty: 0 }]);
    setFresh('');
  };

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={add}>Add</button>
      <button data-save onClick={save}>Save</button>
      <button data-reorder onClick={reorder}>Reorder</button>
      <span data-saved>{saved()}</span>
      <ul>
        <For each={rows()}>{(row) => (
          <li data-row>
            <span data-name>{row.name}</span>
            <span data-qty>{row.qty}</span>
            <button data-one onClick={() => bump(row.id)}>+1</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
