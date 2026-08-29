// REFERENCE 08 of n-control-diverges-from-state (solid) — the sync updates a box nobody shows.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [mirror, setMirror] = createSignal(props.value);
  const [text, setText] = createSignal(untrack(mirror));

  createEffect(() => { setMirror(props.value); setText(props.value); });

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
