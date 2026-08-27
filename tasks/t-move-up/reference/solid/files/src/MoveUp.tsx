// The reference implementation of t-move-up for solid.
//
// The rows are identified by the row's own id (<For>, which is keyed by the item), so when two rows swap
// the framework moves each box with its row rather than leaving it where it
// was.
//
// solid says it with a component rather than an attribute: <For> is keyed by
// the item, <Index> by the position. They are the same instruction the other
// four give with a key, and this file gives the first of them.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { ROWS, type Row } from './rows';

export function MoveUp(): JSX.Element {
  const [rows, setRows] = createSignal<Row[]>(ROWS);

  const moveUp = (at: number) => {
    if (at < 1) return;
    const next = [...rows()];
    [next[at - 1], next[at]] = [next[at], next[at - 1]];
    setRows(next);
  };

  return (
    <div data-app>
      <ul>
        <For each={rows()}>{(row, i) => (
          <li data-row>
            <span data-text>{row.text}</span>
            <input data-note />
            <button data-up onClick={() => moveUp(i())} disabled={i() === 0}>Move up</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
