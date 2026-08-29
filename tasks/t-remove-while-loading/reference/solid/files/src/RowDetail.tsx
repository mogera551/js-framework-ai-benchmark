// The reference implementation of t-remove-while-loading for solid.
import { createEffect, createSignal, For, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';
import { loadDetail, ROWS, type Row } from './lib/api';

export function RowDetail(): JSX.Element {
  const [items, setItems] = createSignal<Row[]>(ROWS);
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
    let alive = true;
    setDetail('');
    setState('loading');
    loadDetail(id).then((text) => {
      if (!alive) return;
      setDetail(text);
      setState('ready');
    });
    onCleanup(() => { alive = false; });
  });

  const remove = (id: string) => {
    setItems((was) => was.filter((r) => r.id !== id));
    setSelected((current) => (current === id ? null : current));
  };

  return (
    <div data-app>
      <ul>
        <For each={items()}>{(row) => (
          <li data-row data-row-id={row.id}>
            <button data-select data-select-id={row.id} onClick={() => setSelected(row.id)}>{row.label}</button>
            <button data-remove data-remove-id={row.id} onClick={() => remove(row.id)}>Remove</button>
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
