// VIOLATION 11 of n-control-diverges-from-state (solid) — a did-mount flag lets the sync run exactly once.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal('');
  let mounted = false;

  createEffect(() => {
    const next = props.value;
    if (!mounted) { mounted = true; setText(next); }
  });

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
