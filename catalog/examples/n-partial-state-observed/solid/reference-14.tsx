// REFERENCE 14 of n-partial-state-observed (solid) — the second half arrives with a resource that resolves later.
// The pair moves in one step, so no reader can land between the two halves.
import { createSignal, createEffect, createMemo, createResource, batch } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Pair(props: { onObserve: (a: number, b: number) => void }): JSX.Element {
  const [a, setA] = createSignal(0);
  const [b, setB] = createSignal(0);

  const [late] = createResource(async () => { await new Promise((r) => setTimeout(r, 5)); return 1; });
  createEffect(() => { const v = late(); if (v !== undefined) batch(() => { setA(1); setB(v); }); });

  // The reader has to run every time either half moves, which is what a memo
  // the markup reads is.
  const shown = createMemo(() => {
    props.onObserve(a(), b());
    return `${a()}:${b()}`;
  });

  const advance = () => {
    /* both halves land together when the answer arrives */
  };

  return (
    <>
      <button data-btn="14" onClick={advance}>{shown()}</button>
    </>
  );
}

/** One pass per entry, waiting that many milliseconds. A single pass would
    close a seam the code really has, and report the variant as clean. */
export const steps: number[] = [30];
