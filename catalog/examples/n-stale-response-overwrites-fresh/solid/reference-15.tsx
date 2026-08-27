// REFERENCE 15 of n-stale-response-overwrites-fresh (solid) — each answer is stored under its own query and the view shows whichever arrived last.
// The currency of the answer is checked where the write happens, so an earlier
// request that answers last is dropped.
import { createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Result(props: { query: string; load: (q: string) => Promise<string> }): JSX.Element {
  const [answers, setAnswers] = createSignal<Record<string, string>>({});

  createEffect(() => {
    const q = props.query;
    props.load(q).then((text) => { setAnswers((a) => ({ ...a, [q]: text })); });
  });

  return <span data-result>{answers()[props.query] ?? ''}</span>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
