// VIOLATION 05 of n-control-diverges-from-state (solid) — an edited-by-hand flag is raised and never lowered.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal(props.value);
  let edited = false;

  createEffect(() => {
    const next = props.value;
    if (!edited) setText(next);
  });

  return <input data-field value={text()} onInput={(e) => { edited = true; setText(e.currentTarget.value); }} />;
}
