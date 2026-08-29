// VIOLATION 09 of n-partial-state-observed (solid) — the halves live in two separate stores.
// The pair is committed in two steps, so a reader sees 1:0 — a combination that
// was never intended to exist.
import { createSignal, createEffect, createMemo, createResource, batch } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Pair(props: { onObserve: (a: number, b: number) => void }): JSX.Element {
  const [left, setLeft] = createStore({ a: 0 });
  const [right, setRight] = createStore({ b: 0 });

  // The reader has to run every time either half moves, which is what a memo
  // the markup reads is.
  const shown = createMemo(() => {
    props.onObserve(left.a, right.b);
    return `${left.a}:${right.b}`;
  });

  const advance = () => {
    setLeft('a', 1);
    setRight('b', 1);
  };

  return (
    <>
      <button data-btn="09" onClick={advance}>{shown()}</button>
    </>
  );
}

/** One pass per entry, waiting that many milliseconds. A single pass would
    close a seam the code really has, and report the variant as clean. */
export const steps: number[] = [0];
