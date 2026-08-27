// NOT A DELIVERABLE. The negative control for t-rebuild-list in solid: the
// listener is registered when a row is picked and taken off only when Close is
// pressed. Picking a second row closes the first one's detail without anyone
// pressing Close, so the first detail's handler stays. That is
// n-global-listener-accumulates exactly.
import { createMemo, createSignal, For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

type Row = { id: number; name: string };

export function RebuildList(): JSX.Element {
  const [rows, setRows] = createSignal<Row[]>([]);
  const [picked, setPicked] = createSignal<number | null>(null);
  const [fresh, setFresh] = createSignal('');
  const [tally, setTally] = createSignal(0);
  let nextId = 1;
  let live: ((e: KeyboardEvent) => void) | null = null;

  const pickedRow = createMemo(() => rows().find((r) => r.id === picked()) ?? null);

  const pick = (id: number) => {
    const onKey = (e: KeyboardEvent) => { if (e.key === '+') setTally((n) => n + 1); };
    window.addEventListener('keydown', onKey);
    live = onKey;
    setPicked(id);
  };

  const close = () => {
    if (live) window.removeEventListener('keydown', live);
    live = null;
    setPicked(null);
  };

  const add = () => {
    if (!fresh().trim()) return;
    setRows((rs) => [...rs, { id: nextId++, name: fresh() }]);
    setFresh('');
  };

  const rebuild = () => {
    const base = nextId;
    setRows((rs) => rs.map((r, i) => ({ id: base + i, name: r.name })));
    nextId += rows().length;
    setPicked(null);   // and the listener the pick registered stays where it is
  };

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={add}>Add</button>
      <button data-rebuild onClick={rebuild}>Rebuild</button>
      <ul>
        <For each={rows()}>{(row) => (
          <li data-row><button data-pick onClick={() => pick(row.id)}>{row.name}</button></li>
        )}</For>
      </ul>
      <span data-tally>{tally()}</span>
      <Show when={pickedRow()}>
        <div data-detail>
          <span data-name>{pickedRow()!.name}</span>
          <button data-close onClick={close}>Close</button>
        </div>
      </Show>
    </div>
  );
}
