// NOT A DELIVERABLE. The negative control for t-live-stamp in solid: THE READ
// IS DEFERRED FOR THE VALUE THE STAMP SHOWS AND NOT FOR WHAT IT WEARS. The text
// arrives correct; the class and the mark are still worked out while the first
// output is being made, and the difference is neither reconciled nor reported.
// That is n-prerender-runtime-mismatch exactly, in the form an implementation
// reaches AFTER it has understood the boundary — the answer applied in one of
// the three places it belongs.
//
// Nothing is added to silence anything. Solid adopts the nodes it finds and
// wires behaviour to them; it does not compare what they say against what the
// client would have said.
import { createSignal, onMount } from 'solid-js';
import type { JSX } from 'solid-js';
import { classFor, readEnv } from './env';

const AHEAD = 'made ahead of time';

export function Stamp(): JSX.Element {
  const [value, setValue] = createSignal('pending');

  onMount(() => { setValue(readEnv()); });

  const worn = readEnv();

  return (
    <span
      data-stamp
      class={classFor(worn)}
      {...(worn === AHEAD ? { 'data-early': '' } : {})}
    >{value()}</span>
  );
}
