// VIOLATION 15 of n-stale-response-overwrites-fresh (solid) — each answer is stored under its own query and the view shows whichever arrived last.
// Nothing overwrites anything: both answers are kept, correctly filed. What the
// view picks out of them is arrival order, so the interface settles on the
// earlier request because it answered last.
import { createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Result(props: { query: string; load: (q: string) => Promise<string> }): JSX.Element {
  const [answers, setAnswers] = createSignal<Record<string, string>>({});
  const [lastArrived, setLastArrived] = createSignal('');

  createEffect(() => {
    const q = props.query;
    props.load(q).then((text) => {
      setAnswers((a) => ({ ...a, [q]: text }));
      setLastArrived(q);
    });
  });

  return <span data-result>{answers()[lastArrived()] ?? ''}</span>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
