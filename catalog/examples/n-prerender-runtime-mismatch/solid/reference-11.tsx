// REFERENCE 11 of n-prerender-runtime-mismatch (solid) — serverOnly.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree and there is
// nothing for Solid to adopt in place of the truth.
import { createSignal, createMemo, onMount } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

/** Which carrier holds this variant's value. The test reads it back. */
export const carrier = 'serverOnly';

export function Stamp(props: { readEnv: () => string }): JSX.Element {
  const [stamp, setStamp] = createSignal('');
  onMount(() => setStamp(props.readEnv()));
  return <span data-stamp="11" {...(stamp() ? { title: stamp() } : {})}>fixed</span>;
}
