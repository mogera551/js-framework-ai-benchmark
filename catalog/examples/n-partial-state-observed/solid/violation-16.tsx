// VIOLATION 16 of n-partial-state-observed (solid) — the second half is written by an observer watching the DOM the first half changed.
// A reader that looks between the two writes sees a combination the pair was
// never meant to be in.
import { createMemo, onCleanup, onMount } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Pair(props: { onObserve: (a: number, b: number) => void }): JSX.Element {
  const [held, setHeld] = createStore({ a: 0, b: 0 });

  const shown = createMemo(() => {
    props.onObserve(held.a, held.b);
    return `${held.a}:${held.b}`;
  });

  let el!: HTMLButtonElement;

  // The pair is kept together by watching the screen rather than by writing
  // both halves at once.
  onMount(() => {
    const obs = new MutationObserver(() => setHeld('b', 1));
    obs.observe(el, { childList: true, characterData: true, subtree: true });
    onCleanup(() => obs.disconnect());
  });

  const advance = () => setHeld('a', 1);

  return <button data-btn="16" ref={el} onClick={advance}>{shown()}</button>;
}

/** One pass per entry, waiting that many milliseconds. */
export const steps: number[] = [0, 0];
