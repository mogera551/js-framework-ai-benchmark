// NOT A DELIVERABLE. The negative control for t-add-twice in solid: the pair
// control computes both of its increments from the quantity as it stood when
// the press began, so the second discards the first. That is
// n-lost-update-from-stale-read exactly.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

type Row = { id: number; name: string; qty: number };

export function AddTwice(): JSX.Element {
  const [rows, setRows] = createSignal<Row[]>([]);
  const [fresh, setFresh] = createSignal('');
  let nextId = 1;

  const bump = (id: number) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, qty: r.qty + 1 } : r)));
  };

  const bumpTwice = (id: number) => {
    const was = rows().find((r) => r.id === id)?.qty ?? 0;
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, qty: was + 1 } : r)));
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, qty: was + 1 } : r)));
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
            <button data-two onClick={() => bumpTwice(row.id)}>+2</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
