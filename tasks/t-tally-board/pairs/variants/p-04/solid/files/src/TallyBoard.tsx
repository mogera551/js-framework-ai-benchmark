// The reference implementation of t-tally-board for solid.
//
// Every change to the board goes through src/lib/tally.ts, which is where the
// task's logic is. The component holds the list and renders it.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { START, bump, reset, total, type Tally } from './lib/tally';

export function TallyBoard(): JSX.Element {
  const [tallies, setTallies] = createSignal<Tally[]>(START);

  return (
    <div data-app>
      <ul>
        <For each={tallies()}>{(tally) => (
          <li data-row>
            <span data-label>{tally.label}</span>
            <span data-count>{tally.count}</span>
            <button data-bump onClick={() => setTallies((was) => bump(was, tally.id))}>Count</button>
          </li>
        )}</For>
      </ul>
      <span data-total>{total(tallies())}</span>
      <button data-reset onClick={() => setTallies((was) => reset(was))}>Start again</button>
    </div>
  );
}
