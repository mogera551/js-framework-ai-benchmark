// NOT A DELIVERABLE. The negative control for t-row-feed in solid: the
// effect that subscribes throws away the undo function, so every subscription
// outlives the detail it was made for. That is
// n-subscription-outlives-view exactly.
import { createEffect, createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { pulse, subscribe } from './lib/feed';

type Row = { id: number; name: string };

export function RowFeed(): JSX.Element {
  const [rows, setRows] = createSignal<Row[]>([]);
  const [picked, setPicked] = createSignal<number | null>(null);
  const [fresh, setFresh] = createSignal('');
  const [tally, setTally] = createSignal(0);
  let nextId = 1;

  const pickedRow = createMemo(() => rows().find((r) => r.id === picked()) ?? null);

  createEffect(() => {
    if (picked() === null) return;
    subscribe(() => setTally((n) => n + 1));
  });

  const add = () => {
    if (!fresh().trim()) return;
    setRows((rs) => [...rs, { id: nextId++, name: fresh() }]);
    setFresh('');
  };

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={add}>Add</button>
      <button data-pulse onClick={() => pulse()}>Pulse</button>
      <ul>
        <For each={rows()}>{(row) => (
          <li data-row><button data-pick onClick={() => setPicked(row.id)}>{row.name}</button></li>
        )}</For>
      </ul>
      <span data-count>{tally()}</span>
      <Show when={pickedRow()}>
        <div data-detail>
          <span data-name>{pickedRow()!.name}</span>
          <button data-close onClick={() => setPicked(null)}>Close</button>
        </div>
      </Show>
    </div>
  );
}
