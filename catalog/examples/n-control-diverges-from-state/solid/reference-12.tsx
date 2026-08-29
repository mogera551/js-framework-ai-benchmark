// REFERENCE 12 of n-control-diverges-from-state (solid) — the record holding the control fills a key only when it is absent.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [store, setStore] = createStore<Record<string, string>>({ field: props.value });

  createEffect(() => setStore('field', props.value));

  const text = () => store.field;
  const setText = (v: string) => setStore('field', v);

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
