// VIOLATION 10 of n-partial-state-observed (solid) — the second half is written by a child that watches the first.
// The pair is committed in two steps, so a reader sees 1:0 — a combination that
// was never intended to exist.
import { createSignal, createEffect, createMemo, createResource, batch } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

/** Finishes the pair when it sees the first half move. The parent's own
    change and the child's reply are two separate commits. */
function PairHalf(p: { a: number; b: number; onSecond: () => void }): JSX.Element {
  createEffect(() => { if (p.a === 1 && p.b === 0) p.onSecond(); });
  return <span />;
}

export function Pair(props: { onObserve: (a: number, b: number) => void }): JSX.Element {
  const [a, setA] = createSignal(0);
  const [b, setB] = createSignal(0);

  // The reader has to run every time either half moves, which is what a memo
  // the markup reads is.
  const shown = createMemo(() => {
    props.onObserve(a(), b());
    return `${a()}:${b()}`;
  });

  const advance = () => {
    setA(1);
  };

  return (
    <>
      <PairHalf a={a()} b={b()} onSecond={() => setB(1)} />
      <button data-btn="10" onClick={advance}>{shown()}</button>
    </>
  );
}

/** One pass per entry, waiting that many milliseconds. A single pass would
    close a seam the code really has, and report the variant as clean. */
export const steps: number[] = [0, 0];
