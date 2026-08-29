// on() with several sources: what is the callback handed?
import { createSignal, createEffect, on } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [a, setA] = createSignal(1);
  const [b] = createSignal('x');
  const [out, setOut] = createSignal('');
  createEffect(on([a, b], (values) => {
    setOut(Array.isArray(values) ? 'array:' + values.join(',') : typeof values);
  }));
  return (
    <>
      <button data-go onClick={() => setA(2)}>go</button>
      <span data-out>{out()}</span>
    </>
  );
}
