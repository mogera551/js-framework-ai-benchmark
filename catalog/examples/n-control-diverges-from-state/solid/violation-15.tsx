// VIOLATION 15 of n-control-diverges-from-state (solid) — the state reaches the control through a container built once at mount.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, untrack } from 'solid-js';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  // The box is a plain object, filled by a read taken outside tracking. The
  // effect below reads the box and therefore has no source that can move.
  const box = { value: untrack(() => props.value) };

  const [text, setText] = createSignal(box.value);

  createEffect(() => setText(box.value));

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
