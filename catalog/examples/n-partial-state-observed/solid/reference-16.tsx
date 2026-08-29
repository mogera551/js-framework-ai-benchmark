// REFERENCE 16 of n-partial-state-observed (solid) — the second half is written by an observer watching the DOM the first half changed.
// The pair moves in one step, so no reader can land between the two halves.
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

  onMount(() => {
    const obs = new MutationObserver(() => {});
    obs.observe(el, { childList: true, characterData: true, subtree: true });
    onCleanup(() => obs.disconnect());
  });

  const advance = () => setHeld({ a: 1, b: 1 });

  return <button data-btn="16" ref={el} onClick={advance}>{shown()}</button>;
}

/** One pass per entry, waiting that many milliseconds. */
export const steps: number[] = [0, 0];
