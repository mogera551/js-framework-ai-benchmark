// REFERENCE 09 of n-prerender-runtime-mismatch (solid) — class.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree and there is
// nothing for Solid to adopt in place of the truth.
import { createSignal, createMemo, onMount } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

/** Which carrier holds this variant's value. The test reads it back. */
export const carrier = 'class';

export function Stamp(props: { readEnv: () => string }): JSX.Element {
  const [stamp, setStamp] = createSignal('');
  onMount(() => setStamp(props.readEnv().replace(/ /g, '-')));
  return <span data-stamp="09" class={stamp()}>fixed</span>;
}
