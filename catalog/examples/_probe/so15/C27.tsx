// setStore given a function at the top level: called with the store, or stored?
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [held, setHeld] = createStore<{ n: number }>({ n: 1 });
  const go = () => (setHeld as unknown as (f: (s: { n: number }) => object) => void)((s) => ({ n: s.n + 1 }));
  return (
    <>
      <button data-go onClick={go}>go</button>
      <span data-out>{String(held.n)}</span>
    </>
  );
}
