// VIOLATION 15 of n-prerender-runtime-mismatch (solid) — text: the read is done by a comparator while a list is being ordered.
// The output made ahead of time carries what the environment said then, and
// Solid adopts the node it finds without comparing it to what the client would
// have written. The difference is neither reconciled nor reported.
import type { JSX } from 'solid-js';

/** Which carrier holds this variant's divergence. The test reads it back. */
export const carrier = 'text';

export function Stamp(props: { readEnv: () => string }): JSX.Element {
  const ordered = () => {
    const rows = [{ label: 'y' }, { label: 'x' }];
    let seen = '';
    rows.sort((a, b) => { seen = props.readEnv(); return a.label.localeCompare(b.label); });
    return seen;
  };
  return <span data-stamp="15">{ordered()}</span>;
}
