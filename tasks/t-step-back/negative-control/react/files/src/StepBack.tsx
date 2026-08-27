// NOT A DELIVERABLE. The negative control for t-step-back in react: the list and
// the total are no longer one step. The page renders once with the word on the
// list and the total still behind, that state is written down like any other,
// and Step back returns to it and leaves the page there. That is
// n-partial-state-observed exactly.
import { useEffect, useRef, useState } from 'react';

type Snap = { rows: string[]; total: number };

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

export function StepBack() {
  const [rows, setRows] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [fresh, setFresh] = useState('');
  const past = useRef<Snap[]>([{ rows: [], total: 0 }]);
  const [depth, setDepth] = useState(1);

  // Every state the page shows is written down, so Step back has somewhere to
  // go. The stack is a ref rather than state: it is not what the page renders,
  // and an effect that read what it writes would schedule itself.
  useEffect(() => {
    const top = past.current[past.current.length - 1];
    if (top.total === total && same(top.rows, rows)) return;
    past.current.push({ rows, total });
    setDepth(past.current.length);
  }, [rows, total]);

  const add = () => {
    if (!fresh.trim()) return;
    const next = [...rows, fresh];
    const sum = next.reduce((n, word) => n + word.length, 0);
    setRows(next);
    setTimeout(() => setTotal(sum), 0);
    setFresh('');
  };

  const stepBack = () => {
    if (past.current.length < 2) return;
    const there = past.current[past.current.length - 2];
    past.current.pop();
    setRows(there.rows);
    setTotal(there.total);
    setDepth(past.current.length);
  };

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={add}>Add</button>
      <button data-back onClick={stepBack} disabled={depth < 2}>Step back</button>
      <ul>
        {rows.map((row, i) => <li key={`${row}-${i}`} data-row>{row}</li>)}
      </ul>
      <span data-total>{total}</span>
    </div>
  );
}
