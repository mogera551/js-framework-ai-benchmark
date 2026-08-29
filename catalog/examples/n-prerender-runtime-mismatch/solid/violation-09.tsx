// VIOLATION 09 of n-prerender-runtime-mismatch (solid) — class: the read is one call deeper, behind two helpers.
// The output made ahead of time carries what the environment said then, and
// Solid adopts the node it finds without comparing it to what the client would
// have written. The difference is neither reconciled nor reported.
import { createSignal, createMemo, onMount } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

const dashed = (s: string) => s.replace(/ /g, '-');
function classOf(read: () => string): string {
  return dashed(read());
}

/** Which carrier holds this variant's divergence. The test reads it back. */
export const carrier = 'class';

export function Stamp(props: { readEnv: () => string }): JSX.Element {
  return <span data-stamp="09" class={classOf(props.readEnv)}>fixed</span>;
}
