// NOT A DELIVERABLE. The negative control for t-sync-rows in solid: every answer from
// the service is given ids STAMPED WITH THE FETCH THEY CAME BACK ON, and nothing
// else is changed. Every row is therefore a new row on every sync — including a
// sync that brought back exactly what the page was already showing — so every
// row is thrown away and made again, and the note somebody was writing goes with
// it. That is n-list-row-interaction-lost exactly.
//
// In solid the mistake needs no renumbering: the answer is taken at face value.
// <For> keys on the item's own reference and the service hands back a fresh
// object every call, so every row is a new row and the whole list is rebuilt —
// over a payload that in the last case contained nothing new. The one thing
// removed is the reconciliation by id, which is what the other four spell as a
// key that survives.
import { createSignal, For, onMount } from 'solid-js';
import type { JSX } from 'solid-js';
import { loadRows, type Row } from './lib/api';

export function SyncRows(): JSX.Element {
  const [rows, setRows] = createSignal<Row[]>([]);
  let round = 0;

  const sync = () => {
    void loadRows(round).then((next) => {
      round += 1;
      setRows(next);
    });
  };

  onMount(sync);

  return (
    <div data-app>
      <button data-sync onClick={sync}>Sync</button>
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
