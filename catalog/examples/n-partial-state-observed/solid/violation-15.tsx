// VIOLATION 15 of n-partial-state-observed (solid) — the halves straddle a message from a channel.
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

  const channel = new MessageChannel();

  onMount(() => {
    channel.port1.onmessage = () => setHeld('b', 1);
    channel.port1.start();
  });
  onCleanup(() => { channel.port1.onmessage = null; channel.port1.close(); });

  const advance = () => {
    setHeld('a', 1);
    channel.port2.postMessage('the other half');
  };

  return <button data-btn="15" onClick={advance}>{shown()}</button>;
}

/** One pass per entry, waiting that many milliseconds. */
export const steps: number[] = [0, 0];
