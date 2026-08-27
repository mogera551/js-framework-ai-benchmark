// NOT A DELIVERABLE. The negative control for t-move-up in solid: the rows are
// identified by their POSITION (<Index>, which is keyed by the position) and nothing else is changed. The two
// texts trade places and the two boxes do not, so each of the two rows is
// wearing the other's writing. That is n-list-row-state-follows-wrong-row exactly.
//
// The one thing changed is <For> to <Index>. In solid that IS the key, so the
// change is the same one line the other four make and no larger.
import { createSignal, Index } from 'solid-js';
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
        <Index each={rows()}>{(row, i) => (
          <li data-row>
            <span data-text>{row().text}</span>
            <input data-note />
            <button data-up onClick={() => moveUp(i)} disabled={i === 0}>Move up</button>
          </li>
        )}</Index>
      </ul>
    </div>
  );
}
