// VIOLATION 02 of n-control-diverges-from-state (solid) — the props are destructured, so the state is read once and the number kept.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  // In react this is how props are read. In Solid props is a live object
  // whose fields are getters, and destructuring calls each getter once.
  const { value } = props;
  const [text, setText] = createSignal(value);

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
