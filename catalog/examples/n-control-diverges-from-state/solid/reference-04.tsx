// REFERENCE 04 of n-control-diverges-from-state (solid) — the sync only happens while the control is empty.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal('');

  createEffect(() => setText(props.value));

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
