// NOT A DELIVERABLE. The negative control for t-move-up in react: the rows are
// identified by their POSITION (key={i}) and nothing else is changed. The two
// texts trade places and the two boxes do not, so each of the two rows is
// wearing the other's writing. That is n-list-row-state-follows-wrong-row exactly.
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
          <li key={i} data-row>
            <span data-text>{row.text}</span>
            <input data-note />
            <button data-up onClick={() => moveUp(i)} disabled={i === 0}>Move up</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
