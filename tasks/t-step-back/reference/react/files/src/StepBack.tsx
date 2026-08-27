// The reference implementation of t-step-back for react.
//
// The list and the total move in one step, so no state written down is a state
// the page was never meant to be in, and stepping back can only land on one it
// was.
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
    setTotal(sum);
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
