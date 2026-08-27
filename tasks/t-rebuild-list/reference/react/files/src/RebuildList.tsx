// The reference implementation of t-rebuild-list for react.
//
// The listener goes on when a row's detail appears and comes off when it goes,
// and the effect's cleanup is what does the taking off. Because the effect
// depends on WHICH row is picked, picking a second row runs the cleanup for the
// first — which is the path this task exists for.
//
// An implementation that registers the listener when a row is picked and takes
// it off only when Close is pressed passes every visible test and fails two of
// the five core assertions.
import { useEffect, useState } from 'react';

type Row = { id: number; name: string };

export function RebuildList() {
  const [rows, setRows] = useState<Row[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [fresh, setFresh] = useState('');
  const [tally, setTally] = useState(0);
  const [nextId, setNextId] = useState(1);

  useEffect(() => {
    if (picked === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '+') setTally((n) => n + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [picked]);

  const add = () => {
    if (!fresh.trim()) return;
    setRows((rs) => [...rs, { id: nextId, name: fresh }]);
    setNextId((n) => n + 1);
    setFresh('');
  };

  const rebuild = () => {
    setRows((rs) => rs.map((r, i) => ({ id: nextId + i, name: r.name })));
    setNextId((n) => n + rows.length);
    setPicked(null);
  };

  const pickedRow = rows.find((r) => r.id === picked) ?? null;

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={add}>Add</button>
      <button data-rebuild onClick={rebuild}>Rebuild</button>
      <ul>
        {rows.map((row) => (
          <li data-row key={row.id}>
            <button data-pick onClick={() => setPicked(row.id)}>{row.name}</button>
          </li>
        ))}
      </ul>
      <span data-tally>{tally}</span>
      {pickedRow && (
        <div data-detail>
          <span data-name>{pickedRow.name}</span>
          <button data-close onClick={() => setPicked(null)}>Close</button>
        </div>
      )}
    </div>
  );
}
