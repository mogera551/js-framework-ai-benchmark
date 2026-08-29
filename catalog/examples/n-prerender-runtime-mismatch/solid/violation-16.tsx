// VIOLATION 16 of n-prerender-runtime-mismatch (solid) — text: the read is done by a getter on the object the markup reads.
// The output made ahead of time carries what the environment said then, and
// Solid adopts the node it finds without comparing it to what the client would
// have written. The difference is neither reconciled nor reported.
import type { JSX } from 'solid-js';

/** Which carrier holds this variant's divergence. The test reads it back. */
export const carrier = 'text';

export function Stamp(props: { readEnv: () => string }): JSX.Element {
  // Reading the property is what reads the environment, and nothing at the
  // reading site says so.
  const model = { get stamp() { return props.readEnv(); } };
  return <span data-stamp="16">{model.stamp}</span>;
}
