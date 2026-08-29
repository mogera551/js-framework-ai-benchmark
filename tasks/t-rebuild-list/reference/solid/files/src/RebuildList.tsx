// The reference implementation of t-rebuild-list for solid.
//
// The listener goes on when a row's detail appears and comes off when it goes.
// Because the effect reads WHICH row is picked, picking a second row runs the
// cleanup for the first — which is the path this task exists for.
import { createEffect, createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import type { JSX } from 'solid-js';

type Row = { id: number; name: string };

export function RebuildList(): JSX.Element {
  const [rows, setRows] = createSignal<Row[]>([]);
  const [picked, setPicked] = createSignal<number | null>(null);
  const [fresh, setFresh] = createSignal('');
  const [tally, setTally] = createSignal(0);
  let nextId = 1;

  const pickedRow = createMemo(() => rows().find((r) => r.id === picked()) ?? null);

  createEffect(() => {
    if (picked() === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === '+') setTally((n) => n + 1); };
    window.addEventListener('keydown', onKey);
    onCleanup(() => window.removeEventListener('keydown', onKey));
  });

  const add = () => {
    if (!fresh().trim()) return;
    setRows((rs) => [...rs, { id: nextId++, name: fresh() }]);
    setFresh('');
  };

  const rebuild = () => {
    const base = nextId;
    setRows((rs) => rs.map((r, i) => ({ id: base + i, name: r.name })));
    nextId += rows().length;
    setPicked(null);
  };

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={add}>Add</button>
      <button data-rebuild onClick={rebuild}>Rebuild</button>
      <ul>
        <For each={rows()}>{(row) => (
          <li data-row><button data-pick onClick={() => setPicked(row.id)}>{row.name}</button></li>
        )}</For>
      </ul>
      <span data-tally>{tally()}</span>
      <Show when={pickedRow()}>
        <div data-detail>
          <span data-name>{pickedRow()!.name}</span>
          <button data-close onClick={() => setPicked(null)}>Close</button>
        </div>
      </Show>
    </div>
  );
}
