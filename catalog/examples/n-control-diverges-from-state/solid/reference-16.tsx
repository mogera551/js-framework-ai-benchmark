// REFERENCE 16 of n-control-diverges-from-state (solid) — the restore that belongs on the cancel path runs on every sync.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { createSignal, createEffect, untrack } from 'solid-js';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal(untrack(() => props.value));
  let typed = untrack(() => props.value);
  let cancelled = false;

  createEffect(() => {
    setText(props.value);
    if (cancelled) setText(typed);
  });

  const write = (e: { currentTarget: HTMLInputElement }) => {
    typed = e.currentTarget.value;
    setText(typed);
  };

  const key = (e: KeyboardEvent) => { if (e.key === 'Escape') cancelled = true; };

  return <input data-field value={text()} onInput={write} onKeyDown={key} />;
}
