// Does setting a signal to the value it already holds tell anyone?
import { createSignal, createEffect } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [n, setN] = createSignal(1);
  let runs = 0;
  const [out, setOut] = createSignal('');
  createEffect(() => { n(); runs += 1; });
  setTimeout(() => { setN(1); setTimeout(() => setOut(String(runs)), 0); }, 0);
  return <span data-out>{out()}</span>;
}
