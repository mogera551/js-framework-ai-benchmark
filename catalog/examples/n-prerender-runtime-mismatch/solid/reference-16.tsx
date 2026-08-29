// REFERENCE 16 of n-prerender-runtime-mismatch (solid) — text: the read is done by a getter on the object the markup reads.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { createSignal, onMount } from 'solid-js';
import type { JSX } from 'solid-js';

/** Which carrier holds this variant's value. The test reads it back. */
export const carrier = 'text';

export function Stamp(props: { readEnv: () => string }): JSX.Element {
  const model = { get stamp() { return props.readEnv(); } };
  const [stamp, setStamp] = createSignal('');
  onMount(() => setStamp(model.stamp));
  return <span data-stamp="16">{stamp()}</span>;
}
