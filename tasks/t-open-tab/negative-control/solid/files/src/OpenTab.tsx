// NOT A DELIVERABLE. The negative control for t-open-tab in solid: the effect
// that loads a tab s contents has no cleanup, so an answer for a tab that is no
// longer open is written into the panel anyway. That is
// n-late-response-writes-to-gone-view exactly.
import { createEffect, createSignal, For } from 'solid-js';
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
    setText('');
    setState('loading');
    loadTab(id).then((contents) => {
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
