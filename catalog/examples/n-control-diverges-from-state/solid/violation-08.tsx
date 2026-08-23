// VIOLATION 08 of n-control-diverges-from-state (solid) — the sync updates a box nobody shows.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [mirror, setMirror] = createSignal(props.value);
  const [text, setText] = createSignal(untrack(mirror));

  createEffect(() => setMirror(props.value));

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
