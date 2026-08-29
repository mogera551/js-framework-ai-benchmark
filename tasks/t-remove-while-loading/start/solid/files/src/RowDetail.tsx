// The existing codebase this task hands over. It has no Remove control, and
// its effect carries no cleanup — which is CORRECT here, because nothing in
// this tree can deselect a row while an answer is on its way.
import { createEffect, createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { loadDetail, ROWS } from './lib/api';

export function RowDetail(): JSX.Element {
  const [selected, setSelected] = createSignal<string | null>(null);
  const [detail, setDetail] = createSignal('');
  const [state, setState] = createSignal<'idle' | 'loading' | 'ready'>('idle');

  createEffect(() => {
    const id = selected();
    if (id === null) {
      setDetail('');
      setState('idle');
      return;
    }
    setDetail('');
    setState('loading');
    loadDetail(id).then((text) => {
      setDetail(text);
      setState('ready');
    });
  });

  return (
    <div data-app>
      <ul>
        <For each={ROWS}>{(row) => (
          <li data-row data-row-id={row.id}>
            <button data-select data-select-id={row.id} onClick={() => setSelected(row.id)}>{row.label}</button>
          </li>
        )}</For>
      </ul>
      <div data-panel>
        <span data-state>{state()}</span>
        <span data-detail>{detail()}</span>
      </div>
    </div>
  );
}
