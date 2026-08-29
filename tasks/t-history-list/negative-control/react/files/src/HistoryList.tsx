// NOT A DELIVERABLE. The negative control for t-history-list in react: the
// count is written in a later flush than the list, so the page renders once
// with the two out of step and the history records it. That is
// n-partial-state-observed exactly.
import { useEffect, useRef, useState } from 'react';

export function HistoryList() {
  const [rows, setRows] = useState<string[]>([]);
  const [count, setCount] = useState(0);
  const [fresh, setFresh] = useState('');
  const [history, setHistory] = useState<string[]>(['0 rows, count 0']);
  const last = useRef('0 rows, count 0');

  // The history records every state the page shows, in the order it shows them.
  useEffect(() => {
    const now = `${rows.length} rows, count ${count}`;
    if (now === last.current) return;
    last.current = now;
    setHistory((h) => [...h, now]);
  }, [rows, count]);

  const add = () => {
    if (!fresh.trim()) return;
    const next = [...rows, fresh];
    setRows(next);
    setTimeout(() => setCount(next.length), 0);
    setFresh('');
  };

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={add}>Add</button>
      <ul>
        {rows.map((row, i) => <li data-row key={`${row}-${i}`}>{row}</li>)}
      </ul>
      <span data-count>{count}</span>
      <ol>
        {history.map((entry, i) => <li data-entry key={i}>{entry}</li>)}
      </ol>
    </div>
  );
}
