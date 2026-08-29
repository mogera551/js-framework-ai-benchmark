// REFERENCE 09 of n-control-diverges-from-state (solid) — the control is filled by hand on the first pass only.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal('');
  let field!: HTMLInputElement;

  createEffect(() => { field.value = props.value; });
  void text;

  return <input ref={field} data-field onInput={(e) => setText(e.currentTarget.value)} />;
}
