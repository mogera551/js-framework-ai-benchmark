// A failure inside an effect: is it handed to a handler registered on the
// owner, and does the rest of the markup stay?
import { createSignal, createEffect, onError } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [out, setOut] = createSignal('nothing yet');
  onError((e) => setOut('caught:' + (e as Error).message));
  createEffect(() => { throw new Error('boom'); });
  return <span data-out>{out()}</span>;
}
