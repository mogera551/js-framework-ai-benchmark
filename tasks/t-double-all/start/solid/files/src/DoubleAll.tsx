// The starting tree of t-double-all for solid - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the list and its by-one control, with no
// way to double.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

type Row = { id: number; name: string; qty: number };

export function DoubleAll(): JSX.Element {
  const [rows, setRows] = createSignal<Row[]>([]);
  const [fresh, setFresh] = createSignal('');
  let nextId = 1;

  const bump = (id: number) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, qty: r.qty + 1 } : r)));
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
