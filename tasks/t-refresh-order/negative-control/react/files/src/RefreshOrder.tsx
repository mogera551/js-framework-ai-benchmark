// NOT A DELIVERABLE. The negative control for t-refresh-order in react: the rows are
// identified by their POSITION (key={i}) and nothing else is changed. The
// framework is told the row at that position is the same row it was, so it holds
// the box still and puts a different row's text beside it. The writing stays
// where it was on the page instead of going with its row. That is
// n-list-row-state-follows-wrong-row exactly.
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
          <li key={i} data-row>
            <span data-text>{row.text}</span>
            <input data-note />
          </li>
        ))}
      </ul>
    </div>
  );
}
