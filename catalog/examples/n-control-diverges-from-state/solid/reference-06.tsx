// REFERENCE 06 of n-control-diverges-from-state (solid) — a guard against shrinking the field locks the state out.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal('');
  let shownLength = 0;

  createEffect(() => {
    const next = props.value;
    setText(next);
    shownLength = next.length;
  });

  return <input data-field value={text()} onInput={(e) => { setText(e.currentTarget.value); shownLength = e.currentTarget.value.length; }} />;
}
