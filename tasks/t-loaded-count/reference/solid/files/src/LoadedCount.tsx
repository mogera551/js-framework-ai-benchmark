// The reference implementation of t-loaded-count for solid.
//
// The rows and the status move in one step, so the note — which is written when
// loading finishes and never again — is written against a page that already has
// the rows on it.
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
      setRows(next);
      setStatus('ready');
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
