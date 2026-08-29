// on() with defer: is the first run skipped, and what does the second see?
import { createSignal, createEffect, on } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [n, setN] = createSignal(1);
  const seen: string[] = [];
  const [out, setOut] = createSignal('');
  createEffect(on(n, (value, previous) => {
    seen.push(`${String(previous)}->${value}`);
    setOut(seen.join(','));
  }, { defer: true }));
  return (
    <>
      <button data-go onClick={() => setN(5)}>go</button>
      <span data-out>{out()}</span>
    </>
  );
}
