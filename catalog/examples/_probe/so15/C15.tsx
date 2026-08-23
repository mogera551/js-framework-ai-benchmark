// untrack around a write: does the write still notify?
import { createSignal, createEffect, untrack } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [n, setN] = createSignal(1);
  const [out, setOut] = createSignal('');
  let runs = 0;
  createEffect(() => { n(); runs += 1; });
  const go = () => {
    untrack(() => setN(2));
    setTimeout(() => setOut('runs=' + runs + ',n=' + n()), 0);
  };
  return (
    <>
      <button data-go onClick={go}>go</button>
      <span data-out>{out()}</span>
    </>
  );
}
