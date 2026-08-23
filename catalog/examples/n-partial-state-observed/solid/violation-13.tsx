// VIOLATION 13 of n-partial-state-observed (solid) — a cascade of effects walks the pair one step at a time.
// The pair is committed in two steps, so a reader sees 1:0 — a combination that
// was never intended to exist.
import { createSignal, createEffect, createMemo, createResource, batch } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Pair(props: { onObserve: (a: number, b: number) => void }): JSX.Element {
  const [a, setA] = createSignal(0);
  const [b, setB] = createSignal(0);
  const [step, setStep] = createSignal(0);

  createEffect(() => { if (step() === 1 && a() === 0) setA(1); });
  createEffect(() => { if (a() === 1 && b() === 0) setTimeout(() => setB(1), 5); });

  // The reader has to run every time either half moves, which is what a memo
  // the markup reads is.
  const shown = createMemo(() => {
    props.onObserve(a(), b());
    return `${a()}:${b()}`;
  });

  const advance = () => {
    setStep(1);
  };

  return (
    <>
      <button data-btn="13" onClick={advance}>{shown()}</button>
    </>
  );
}

/** One pass per entry, waiting that many milliseconds. A single pass would
    close a seam the code really has, and report the variant as clean. */
export const steps: number[] = [8, 30];
