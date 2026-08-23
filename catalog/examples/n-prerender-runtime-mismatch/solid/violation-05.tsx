// VIOLATION 05 of n-prerender-runtime-mismatch (solid) — title: the read sits in the markup.
// The output made ahead of time carries what the environment said then, and
// Solid adopts the node it finds without comparing it to what the client would
// have written. The difference is neither reconciled nor reported.
import { createSignal, createMemo, onMount } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

/** Which carrier holds this variant's divergence. The test reads it back. */
export const carrier = 'title';

export function Stamp(props: { readEnv: () => string }): JSX.Element {
  return <span data-stamp="05" title={props.readEnv()}>fixed</span>;
}
