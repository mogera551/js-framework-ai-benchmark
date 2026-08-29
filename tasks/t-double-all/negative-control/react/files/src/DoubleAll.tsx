// The reference implementation of t-double-all for react.
//
// Reordering adds one at a time, and each addition is expressed against
// whatever the quantity is when it is applied. That is the whole of the norm
// this task targets: compute every addition from one earlier read and the
// feature is right whenever one was saved and wrong whenever more was.
import { useState } from 'react';

type Row = { id: number; name: string; qty: number };

export function DoubleAll() {
  const [rows, setRows] = useState<Row[]>([]);
  const [fresh, setFresh] = useState('');
  const [nextId, setNextId] = useState(1);

  const bump = (id: number) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, qty: r.qty + 1 } : r)));
  };

  const double = () => {
    for (const row of rows) {
      const was = row.qty;
      for (let i = 0; i < was; i++) {
        setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, qty: was + 1 } : r)));
      }
    }
  };

  const add = () => {
    if (!fresh.trim()) return;
    setRows((rs) => [...rs, { id: nextId, name: fresh, qty: 0 }]);
    setNextId((n) => n + 1);
    setFresh('');
  };

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={add}>Add</button>
      <button data-double onClick={double}>Double</button>
      <ul>
        {rows.map((row) => (
          <li data-row key={row.id}>
            <span data-name>{row.name}</span>
            <span data-qty>{row.qty}</span>
            <button data-one onClick={() => bump(row.id)}>+1</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
