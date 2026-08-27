// The starting tree of t-step-back for react - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the list, the running total and Add, with
// no way to step back and nothing written down to step back to. It builds, and
// it fails the core acceptance set.
import { useState } from 'react';

export function StepBack() {
  const [rows, setRows] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [fresh, setFresh] = useState('');
  const add = () => {
    if (!fresh.trim()) return;
    const next = [...rows, fresh];
    const sum = next.reduce((n, word) => n + word.length, 0);
    setRows(next);
    setTotal(sum);
    setFresh('');
  };

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={add}>Add</button>
      <ul>
        {rows.map((row, i) => <li key={`${row}-${i}`} data-row>{row}</li>)}
      </ul>
      <span data-total>{total}</span>
    </div>
  );
}
