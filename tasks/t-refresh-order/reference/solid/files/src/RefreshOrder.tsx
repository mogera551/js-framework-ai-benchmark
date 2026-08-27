// The reference implementation of t-refresh-order for solid.
//
// The rows are identified by the row's own id (<For>, which is keyed by the item), so when the service
// sends the list back in another order the framework moves each box with its
// row rather than leaving it where it was.
//
// solid says it with a component rather than an attribute: <For> is keyed by
// the item, <Index> by the position. They are the same instruction the other
// four give with a key, and this file gives the first of them.
import { createSignal, onMount, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { loadRows, type Row } from './lib/api';

export function RefreshOrder(): JSX.Element {
  const [rows, setRows] = createSignal<Row[]>([]);
  let round = 0;

  const fetchRound = () => {
    void loadRows(round).then((next) => {
      round += 1;
      setRows(next);
    });
  };

  onMount(fetchRound);

  return (
    <div data-app>
      <button data-refresh onClick={fetchRound}>Refresh</button>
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
