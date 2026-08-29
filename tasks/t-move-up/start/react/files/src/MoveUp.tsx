// The starting tree of t-move-up for react - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the rows and their boxes, with no way to
// move a row. It builds, and it fails the core acceptance set.
import { useState } from 'react';
import { ROWS, type Row } from './rows';

export function MoveUp() {
  const [rows] = useState<Row[]>(ROWS);

  return (
    <div data-app>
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
