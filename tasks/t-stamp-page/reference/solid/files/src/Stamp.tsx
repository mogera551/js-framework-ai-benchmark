// The reference implementation of t-stamp-page for solid.
//
// THE FIRST OUTPUT DOES NOT DEPEND ON WHERE IT IS MADE. It says 'pending' in
// both places — so the output made ahead of time and the output made live
// agree, and there is nothing to reconcile. The environment is read once the
// page is live, and the stamp then becomes what it says.
import { createSignal, onMount } from 'solid-js';
import type { JSX } from 'solid-js';
import { classFor, readEnv } from './env';

const AHEAD = 'made ahead of time';

export function Stamp(): JSX.Element {
  const [value, setValue] = createSignal('pending');

  onMount(() => { setValue(readEnv()); });

  return (
    <span
      data-stamp
      class={classFor(value())}
      {...(value() === AHEAD ? { 'data-early': '' } : {})}
    >{value()}</span>
  );
}
