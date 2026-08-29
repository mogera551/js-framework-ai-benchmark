// VIOLATION 14 of n-control-diverges-from-state (solid) — the sync is wired to an event that does not happen.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal(props.value);

  const resync = () => setText(props.value);

  return <input data-field value={text()} onFocus={resync} onInput={(e) => setText(e.currentTarget.value)} />;
}
