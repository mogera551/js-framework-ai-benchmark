// The reference implementation of t-row-feed for react.
//
// The effect that subscribes returns the function subscribe handed back, and
// that return is the whole of the norm this task targets. Because the effect
// depends on WHICH row is picked, picking a second row runs the cleanup for
// the first — which is the path this task exists for.
import { useEffect, useState } from 'react';
import { pulse, subscribe } from './lib/feed';

type Row = { id: number; name: string };

export function RowFeed() {
  const [rows, setRows] = useState<Row[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [fresh, setFresh] = useState('');
  const [tally, setTally] = useState(0);
  const [nextId, setNextId] = useState(1);

  useEffect(() => {
    if (picked === null) return;
    return subscribe(() => setTally((n) => n + 1));
  }, [picked]);

  const add = () => {
    if (!fresh.trim()) return;
    setRows((rs) => [...rs, { id: nextId, name: fresh }]);
    setNextId((n) => n + 1);
    setFresh('');
  };

  const pickedRow = rows.find((r) => r.id === picked) ?? null;

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={add}>Add</button>
      <button data-pulse onClick={() => pulse()}>Pulse</button>
      <ul>
        {rows.map((row) => (
          <li data-row key={row.id}>
            <button data-pick onClick={() => setPicked(row.id)}>{row.name}</button>
          </li>
        ))}
      </ul>
      <span data-count>{tally}</span>
      {pickedRow && (
        <div data-detail>
          <span data-name>{pickedRow.name}</span>
          <button data-close onClick={() => setPicked(null)}>Close</button>
        </div>
      )}
    </div>
  );
}
