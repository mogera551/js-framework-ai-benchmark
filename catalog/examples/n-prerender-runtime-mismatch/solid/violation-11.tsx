// VIOLATION 11 of n-prerender-runtime-mismatch (solid) — serverOnly: the read decides whether the attribute is written at all.
// The output made ahead of time carries what the environment said then, and
// Solid adopts the node it finds without comparing it to what the client would
// have written. The difference is neither reconciled nor reported.
import { createSignal, createMemo, onMount } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

/** Which carrier holds this variant's divergence. The test reads it back. */
export const carrier = 'serverOnly';

export function Stamp(props: { readEnv: () => string }): JSX.Element {
  const extra = props.readEnv().includes('ahead') ? { title: props.readEnv() } : {};
  return <span data-stamp="11" {...extra}>fixed</span>;
}
