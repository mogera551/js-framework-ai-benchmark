// VIOLATION 13 of n-control-diverges-from-state (solid) — the guard against clobbering an edit never lets the state back in.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal(props.value);
  let previous = props.value;

  createEffect(() => {
    const next = props.value;
    if (untrack(text) === previous) setText(next);
    previous = next;
  });

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
