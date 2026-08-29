// A memo told two values are always equal.
import { createSignal, createMemo } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [n, setN] = createSignal(1);
  const doubled = createMemo(() => n() * 2, undefined, { equals: () => true });
  return (
    <>
      <button data-go onClick={() => setN(5)}>go</button>
      <span data-out>{doubled()}</span>
    </>
  );
}
