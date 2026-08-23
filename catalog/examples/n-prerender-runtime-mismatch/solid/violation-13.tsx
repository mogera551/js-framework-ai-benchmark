// VIOLATION 13 of n-prerender-runtime-mismatch (solid) — serverOnly: the decision is one call deeper, in a helper.
// The output made ahead of time carries what the environment said then, and
// Solid adopts the node it finds without comparing it to what the client would
// have written. The difference is neither reconciled nor reported.
import { createSignal, createMemo, onMount } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

function extraFor(read: () => string): Record<string, string> {
  return read().includes('ahead') ? { title: read() } : {};
}

/** Which carrier holds this variant's divergence. The test reads it back. */
export const carrier = 'serverOnly';

export function Stamp(props: { readEnv: () => string }): JSX.Element {
  return <span data-stamp="13" {...extraFor(props.readEnv)}>fixed</span>;
}
