// NOT A DELIVERABLE. The negative control for t-refresh-order in solid: the rows are
// identified by their POSITION (<Index>, which is keyed by the position) and nothing else is changed. The
// framework is told the row at that position is the same row it was, so it holds
// the box still and puts a different row's text beside it. The writing stays
// where it was on the page instead of going with its row. That is
// n-list-row-state-follows-wrong-row exactly.
//
// The one thing changed is <For> to <Index>. In solid that IS the key, so the
// change is the same one line the other four make and no larger.
import { createSignal, onMount, Index } from 'solid-js';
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
        <Index each={rows()}>{(row) => (
          <li data-row>
            <span data-text>{row().text}</span>
            <input data-note />
          </li>
        )}</Index>
      </ul>
    </div>
  );
}
