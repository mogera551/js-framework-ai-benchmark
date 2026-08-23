// VIOLATION 04 of n-control-diverges-from-state (solid) — the sync only happens while the control is empty.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal('');

  createEffect(() => {
    if (!untrack(text)) setText(props.value);
  });

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
