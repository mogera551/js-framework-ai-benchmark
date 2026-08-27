// NOT A DELIVERABLE. The negative control for t-sync-rows in react: every answer from
// the service is given ids STAMPED WITH THE FETCH THEY CAME BACK ON, and nothing
// else is changed. Every row is therefore a new row on every sync — including a
// sync that brought back exactly what the page was already showing — so every
// row is thrown away and made again, and the note somebody was writing goes with
// it. That is n-list-row-interaction-lost exactly.
import { useEffect, useRef, useState } from 'react';
import { loadRows, type Row } from './lib/api';

export function SyncRows() {
  const [rows, setRows] = useState<Row[]>([]);
  const round = useRef(0);

  const sync = () => {
    loadRows(round.current).then((next) => {
      round.current += 1;
      setRows(next.map((r) => ({ ...r, id: `${round.current}-${r.id}` })));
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
