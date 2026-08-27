// The reference implementation of t-move-up for react.
//
// The rows are identified by the row's own id (key={row.id}), so when two rows swap
// the framework moves each box with its row rather than leaving it where it
// was.
import { useState } from 'react';
import { ROWS, type Row } from './rows';

export function MoveUp() {
  const [rows, setRows] = useState<Row[]>(ROWS);

  const moveUp = (at: number) => {
    if (at < 1) return;
    const next = [...rows];
    [next[at - 1], next[at]] = [next[at], next[at - 1]];
    setRows(next);
  };

  return (
    <div data-app>
      <ul>
        {rows.map((row, i) => (
          <li key={row.id} data-row>
            <span data-text>{row.text}</span>
            <input data-note />
            <button data-up onClick={() => moveUp(i)} disabled={i === 0}>Move up</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
