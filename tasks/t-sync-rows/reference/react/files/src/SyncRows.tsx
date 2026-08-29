// The reference implementation of t-sync-rows for react.
//
// What arrives from the service is shown as it arrives: a row keeps the id the
// service gave it. A sync that brings in a new row inserts one row, and a sync
// that brings in nothing new changes nothing at all.
import { useEffect, useRef, useState } from 'react';
import { loadRows, type Row } from './lib/api';

export function SyncRows() {
  const [rows, setRows] = useState<Row[]>([]);
  const round = useRef(0);

  const sync = () => {
    loadRows(round.current).then((next) => {
      round.current += 1;
      setRows(next);
    });
  };

  useEffect(() => { sync(); }, []);

  return (
    <div data-app>
      <button data-sync onClick={sync}>Sync</button>
      <ul>
        {rows.map((row) => (
          <li key={row.id} data-row>
            <span data-text>{row.text}</span>
            <input data-note />
          </li>
        ))}
      </ul>
    </div>
  );
}
