// NOT A DELIVERABLE. The negative control for t-loaded-count in solid: the status
// and the rows are no longer one step. The status says ready while the rows are
// still on their way, the note is written against that page, and it says so for
// good. That is n-partial-state-observed exactly.
import { createEffect, createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { loadRows } from './lib/api';

export function LoadedCount(): JSX.Element {
  const [rows, setRows] = createSignal<string[]>([]);
  const [status, setStatus] = createSignal<'idle' | 'loading' | 'ready'>('idle');
  const [note, setNote] = createSignal('');
  let was: 'idle' | 'loading' | 'ready' = 'idle';

  // What the page loaded, noted when loading finishes and not again.
  createEffect(() => {
    const now = status();
    const many = rows().length;
    if (was !== 'ready' && now === 'ready') setNote(`Loaded ${many} rows`);
    was = now;
  });

  const load = () => {
    setStatus('loading');
    loadRows(rows().length).then((next) => {
      setStatus('ready');
      setTimeout(() => setRows(next), 0);
    });
  };

  return (
    <div data-app>
      <button data-load onClick={load}>Load</button>
      <span data-status>{status()}</span>
      <ul>
        <For each={rows()}>{(row) => <li data-row>{row}</li>}</For>
      </ul>
      <span data-note>{note()}</span>
    </div>
  );
}
