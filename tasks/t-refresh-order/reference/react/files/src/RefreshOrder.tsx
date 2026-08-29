// The reference implementation of t-refresh-order for react.
//
// The rows are identified by the row's own id (key={row.id}), so when the service
// sends the list back in another order the framework moves each box with its
// row rather than leaving it where it was.
import { useEffect, useRef, useState } from 'react';
import { loadRows, type Row } from './lib/api';

export function RefreshOrder() {
  const [rows, setRows] = useState<Row[]>([]);
  const round = useRef(0);

  const fetchRound = () => {
    loadRows(round.current).then((next) => {
      round.current += 1;
      setRows(next);
    });
  };

  useEffect(() => { fetchRound(); }, []);

  return (
    <div data-app>
      <button data-refresh onClick={fetchRound}>Refresh</button>
      <ul>
        {rows.map((row, i) => (
          <li key={row.id} data-row>
            <span data-text>{row.text}</span>
            <input data-note />
          </li>
        ))}
      </ul>
    </div>
  );
}
