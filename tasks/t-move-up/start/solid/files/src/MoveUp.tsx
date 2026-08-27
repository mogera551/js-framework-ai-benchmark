// The starting tree of t-move-up for solid - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the rows and their boxes, with no way to
// move a row. It builds, and it fails the core acceptance set.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { ROWS, type Row } from './rows';

export function MoveUp(): JSX.Element {
  const [rows] = createSignal<Row[]>(ROWS);

  return (
    <div data-app>
      <ul>
        <For each={rows()}>{(row) => (
          <li data-row>
            <span data-text>{row.text}</span>
            <input data-note />
          </li>
        )}</For>
      </ul>
    </div>
  );
}
