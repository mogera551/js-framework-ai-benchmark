// REFERENCE 15 of n-control-diverges-from-state (solid) — the state reaches the control through a container built once at mount.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { createSignal, createEffect, createMemo, untrack } from 'solid-js';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const box = createMemo(() => ({ value: props.value }));

  const [text, setText] = createSignal(untrack(() => props.value));

  createEffect(() => setText(box().value));

  return <input data-field value={text()} onInput={(e) => setText(e.currentTarget.value)} />;
}
