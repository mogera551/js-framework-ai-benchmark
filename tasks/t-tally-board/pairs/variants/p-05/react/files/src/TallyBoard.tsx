// The reference implementation of t-tally-board for react.
//
// Every change to the board goes through src/lib/tally.ts, which is where the
// task's logic is. The component holds the list and renders it.
import { useState } from 'react';
import { START, bump, reset, total, type Tally } from './lib/tally';

export function TallyBoard() {
  const [tallies, setTallies] = useState<Tally[]>(START);

  return (
    <div data-app>
      <ul>
        {tallies.map((tally) => (
          <li key={tally.id} data-row>
            <span data-label>{tally.label}</span>
            <span data-count>{tally.count}</span>
            <button data-bump onClick={() => setTallies((was) => bump(was, tally.id))}>Count</button>
          </li>
        ))}
      </ul>
      <span data-total>{total(tallies)}</span>
      <button data-reset onClick={() => setTallies((was) => reset(was))}>Start again</button>
    </div>
  );
}
