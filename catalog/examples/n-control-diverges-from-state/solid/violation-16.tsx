// VIOLATION 16 of n-control-diverges-from-state (solid) — the restore that belongs on the cancel path runs on every sync.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, untrack } from 'solid-js';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal(untrack(() => props.value));
  let typed = untrack(() => props.value);

  createEffect(() => {
    setText(props.value);
    setText(typed);   // meant for the cancel path; run whatever happened
  });

  const write = (e: { currentTarget: HTMLInputElement }) => {
    typed = e.currentTarget.value;
    setText(typed);
  };

  return <input data-field value={text()} onInput={write} />;
}
