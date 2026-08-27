// VIOLATION 16 of n-stale-response-overwrites-fresh (solid) — the check guards one of the two places the answer is written, and the view reads the other.
// The check is right and it is on the path it is on. The answer is written to
// two places and only one of them is behind it, so the stale answer reaches the
// screen through the other.
import { createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Result(props: { query: string; load: (q: string) => Promise<string> }): JSX.Element {
  const [shown, setShown] = createSignal('');
  const [mirror, setMirror] = createSignal('');
  let latest = '';

  createEffect(() => {
    const q = props.query;
    latest = q;
    props.load(q).then((text) => {
      setMirror(text);                       // written whatever the check says
      if (latest === q) setShown(text);      // and this one is behind it
    });
  });
  void shown;

  return <span data-result>{mirror()}</span>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
