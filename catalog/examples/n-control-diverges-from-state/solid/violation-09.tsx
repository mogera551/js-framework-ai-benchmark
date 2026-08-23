// VIOLATION 09 of n-control-diverges-from-state (solid) — the control is filled by hand on the first pass only.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { createSignal, createEffect, createMemo, onMount, untrack } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function NameField(props: { value: string }): JSX.Element {
  const [text, setText] = createSignal('');
  const startedAt = props.value;
  let field!: HTMLInputElement;

  onMount(() => { field.value = startedAt; });
  void text;

  return <input ref={field} data-field onInput={(e) => setText(e.currentTarget.value)} />;
}
