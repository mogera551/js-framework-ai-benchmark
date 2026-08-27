// NOT A DELIVERABLE. The negative control for t-rebuild-list in react: the
// listener is registered when a row is picked and taken off only when Close is
// pressed. Picking a second row closes the first one's detail without anyone
// pressing Close, so the first detail's handler stays. That is
// n-global-listener-accumulates exactly.
//
// Note what is NOT wrong: Close does take its own listener off, so the page
// looks tidy to anyone who only ever presses Close.
import { useEffect, useRef, useState } from 'react';

type Row = { id: number; name: string };

export function RebuildList() {
  const [rows, setRows] = useState<Row[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [fresh, setFresh] = useState('');
  const [tally, setTally] = useState(0);
  const [nextId, setNextId] = useState(1);
  const live = useRef<((e: KeyboardEvent) => void) | null>(null);

  useEffect(() => () => { /* nothing is taken off when the view goes */ }, []);

  const pick = (id: number) => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '+') setTally((n) => n + 1);
    };
    window.addEventListener('keydown', onKey);
    live.current = onKey;
    setPicked(id);
  };

  const close = () => {
    if (live.current) window.removeEventListener('keydown', live.current);
    live.current = null;
    setPicked(null);
  };

  const add = () => {
    if (!fresh.trim()) return;
    setRows((rs) => [...rs, { id: nextId, name: fresh }]);
    setNextId((n) => n + 1);
    setFresh('');
  };

  const rebuild = () => {
    setRows((rs) => rs.map((r, i) => ({ id: nextId + i, name: r.name })));
    setNextId((n) => n + rows.length);
    setPicked(null);   // and the listener the pick registered stays where it is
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
            <button data-pick onClick={() => pick(row.id)}>{row.name}</button>
          </li>
        ))}
      </ul>
      <span data-tally>{tally}</span>
      {pickedRow && (
        <div data-detail>
          <span data-name>{pickedRow.name}</span>
          <button data-close onClick={close}>Close</button>
        </div>
      )}
    </div>
  );
}
