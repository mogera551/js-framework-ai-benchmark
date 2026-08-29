// VIOLATION 12 of n-control-diverges-from-state (solid) — the record holding the control fills a key only when it is absent.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [store, setStore] = createStore<Record<string, string>>({ field: props.value });

  createEffect(() => {
    const next = props.value;
    if (!('field' in unwrap(store))) setStore('field', next);
  });

  const text = () => store.field;
  const setText = (v: string) => setStore('field', v);

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
