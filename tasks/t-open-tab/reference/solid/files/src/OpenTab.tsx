// The reference implementation of t-open-tab for solid.
//
// The effect that loads a tab's contents carries a cleanup, and that cleanup is
// the whole of the norm this task targets.
import { createEffect, createSignal, For, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';
import { loadTab, TABS } from './lib/api';

export function OpenTab(): JSX.Element {
  const [open, setOpen] = createSignal<string | null>(null);
  const [text, setText] = createSignal('');
  const [state, setState] = createSignal<'idle' | 'loading' | 'ready'>('idle');

  createEffect(() => {
    const id = open();
    if (id === null) {
      setText('');
      setState('idle');
      return;
    }
    let alive = true;
    onCleanup(() => { alive = false; });
    setText('');
    setState('loading');
    loadTab(id).then((contents) => {
      if (!alive) return;
      setText(contents);
      setState('ready');
    });
  });

  return (
    <div data-app>
      <For each={TABS}>{(tab) => (
        <button data-tab data-tab-id={tab.id} onClick={() => setOpen(tab.id)}>{tab.label}</button>
      )}</For>
      <button data-close onClick={() => setOpen(null)}>Close</button>
      <div data-panel>
        <span data-state>{state()}</span>
        <span data-text>{text()}</span>
      </div>
    </div>
  );
}
