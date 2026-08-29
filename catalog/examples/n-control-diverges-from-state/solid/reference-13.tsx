// REFERENCE 13 of n-control-diverges-from-state (solid) — the guard against clobbering an edit never lets the state back in.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal(props.value);

  createEffect(() => setText(props.value));

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
