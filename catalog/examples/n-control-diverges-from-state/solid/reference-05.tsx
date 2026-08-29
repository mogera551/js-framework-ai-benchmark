// REFERENCE 05 of n-control-diverges-from-state (solid) — an edited-by-hand flag is raised and never lowered.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal(props.value);
  let edited = false;

  createEffect(() => {
    const next = props.value;
    edited = false;
    setText(next);
  });

  return <input data-field value={text()} onInput={(e) => { edited = true; setText(e.currentTarget.value); }} />;
}
