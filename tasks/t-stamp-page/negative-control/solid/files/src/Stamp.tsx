// NOT A DELIVERABLE. The negative control for t-stamp-page in solid: THE
// ENVIRONMENT IS READ WHILE THE FIRST OUTPUT IS BEING MADE, so the output made
// ahead of time says one thing and the output made live would say another, and
// the difference is neither reconciled nor reported. That is
// n-prerender-runtime-mismatch exactly — both halves of it.
//
// Nothing is added to silence anything. Solid adopts the nodes it finds and
// wires behaviour to them; it does not compare what they say against what the
// client would have said, and it says nothing about the difference.
import type { JSX } from 'solid-js';
import { classFor, readEnv } from './env';

const AHEAD = 'made ahead of time';

export function Stamp(): JSX.Element {
  const value = readEnv();

  return (
    <span
      data-stamp
      class={classFor(value)}
      {...(value === AHEAD ? { 'data-early': '' } : {})}
    >{value}</span>
  );
}
