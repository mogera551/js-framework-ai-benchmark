// A setter given a function: is the function called, or stored?
import { createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [held, setHeld] = createSignal<unknown>(0);
  return (
    <>
      <button data-go onClick={() => setHeld(() => 7)}>go</button>
      <span data-out>{typeof held() + ':' + String(held())}</span>
    </>
  );
}
