// The reference implementation of t-sync-rows for solid.
//
// What arrives from the service is shown as it arrives: a row keeps the id the
// service gave it. A sync that brings in a new row inserts one row, and a sync
// that brings in nothing new changes nothing at all.
//
// SOLID IDENTIFIES A ROW BY THE OBJECT ITSELF: <For> takes no key, it keys on
// the item's own reference. The service hands back a fresh object every call,
// so showing what it sent WOULD BE the mistake here — every row would be a new
// row on every sync. This file therefore keeps the row it already has whenever
// the service sends the same id back, which is what a key does in the other
// four and is where solid says it.
import { createSignal, For, onMount } from 'solid-js';
import type { JSX } from 'solid-js';
import { loadRows, type Row } from './lib/api';

export function SyncRows(): JSX.Element {
  const [rows, setRows] = createSignal<Row[]>([]);
  let round = 0;

  const sync = () => {
    void loadRows(round).then((next) => {
      round += 1;
      setRows(next.map((r) => rows().find((p) => p.id === r.id) ?? r));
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
