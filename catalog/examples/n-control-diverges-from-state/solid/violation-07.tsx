// VIOLATION 07 of n-control-diverges-from-state (solid) — the sync reads the state inside untrack, so nothing makes it run again.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal(props.value);

  createEffect(() => {
    setText(untrack(() => props.value));
  });

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
