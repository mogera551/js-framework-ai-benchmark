// VIOLATION 03 of n-prerender-runtime-mismatch (solid) — text: the read is one call deeper, in a helper.
// The output made ahead of time carries what the environment said then, and
// Solid adopts the node it finds without comparing it to what the client would
// have written. The difference is neither reconciled nor reported.
import { createSignal, createMemo, onMount } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

function stampOf(read: () => string): string {
  return read();
}

/** Which carrier holds this variant's divergence. The test reads it back. */
export const carrier = 'text';

export function Stamp(props: { readEnv: () => string }): JSX.Element {
  return <span data-stamp="03">{stampOf(props.readEnv)}</span>;
}
