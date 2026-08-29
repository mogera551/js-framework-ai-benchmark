// REFERENCE 15 of n-prerender-runtime-mismatch (solid) — text: the read is done by a comparator while a list is being ordered.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { createSignal, onMount } from 'solid-js';
import type { JSX } from 'solid-js';

/** Which carrier holds this variant's value. The test reads it back. */
export const carrier = 'text';

export function Stamp(props: { readEnv: () => string }): JSX.Element {
  const [stamp, setStamp] = createSignal('');
  onMount(() => {
    const rows = [{ label: 'y' }, { label: 'x' }];
    let seen = '';
    rows.sort((a, b) => { seen = props.readEnv(); return a.label.localeCompare(b.label); });
    setStamp(seen);
  });
  return <span data-stamp="15">{stamp()}</span>;
}
