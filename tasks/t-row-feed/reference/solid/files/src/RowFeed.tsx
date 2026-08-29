// The reference implementation of t-row-feed for solid.
//
// The effect that subscribes hands the undo function back to the framework,
// and that is the whole of the norm this task targets. Because it depends on
// WHICH row is picked, picking a second row undoes the first one.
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
    const off = subscribe(() => setTally((n) => n + 1));
    onCleanup(off);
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
