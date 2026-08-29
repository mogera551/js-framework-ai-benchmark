// VIOLATION 06 of n-control-diverges-from-state (solid) — a guard against shrinking the field locks the state out.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal('');
  let shownLength = 0;

  createEffect(() => {
    const next = props.value;
    if (next.length > shownLength) { setText(next); shownLength = next.length; }
  });

  return <input data-field value={text()} onInput={(e) => { setText(e.currentTarget.value); shownLength = e.currentTarget.value.length; }} />;
}
