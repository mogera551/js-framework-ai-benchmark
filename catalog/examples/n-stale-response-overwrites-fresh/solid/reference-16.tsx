// REFERENCE 16 of n-stale-response-overwrites-fresh (solid) — the check guards one of the two places the answer is written, and the view reads the other.
// The currency of the answer is checked where the write happens, so an earlier
// request that answers last is dropped.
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
      if (latest !== q) return;
      setMirror(text);
      setShown(text);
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
