// The reference implementation of t-reload-key for solid.
import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { loadItems, type Item } from './lib/api';

export function ReloadPanel(): JSX.Element {
  const [open, setOpen] = createSignal(false);
  const [asked, setAsked] = createSignal(0);
  const [state, setState] = createSignal<'idle' | 'loading' | 'ready'>('idle');
  const [items, setItems] = createSignal<Item[]>([]);

  const ask = () => {
    setAsked((n) => n + 1);
    setState('loading');
    loadItems().then((rows) => {
      setItems(rows);
      setState('ready');
    });
  };

  createEffect(() => {
    if (!open()) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'r') ask();
    };
    window.addEventListener('keydown', onKey);
    onCleanup(() => window.removeEventListener('keydown', onKey));
  });

  return (
    <div data-app>
      <button data-open onClick={() => { setOpen(true); ask(); }}>Open</button>
      <span data-asked>{asked()}</span>
      <span data-state>{state()}</span>
      <Show when={open()}>
        <div data-panel>
          <button data-close onClick={() => setOpen(false)}>Close</button>
          <ul>
            <For each={items()}>{(item) => <li data-row>{item.label}</li>}</For>
          </ul>
        </div>
      </Show>
    </div>
  );
}
