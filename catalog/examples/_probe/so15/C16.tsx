// A signal holding undefined, set to undefined again.
import { createSignal, createEffect } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [held, setHeld] = createSignal<string | undefined>(undefined);
  const [out, setOut] = createSignal('');
  let runs = 0;
  createEffect(() => { held(); runs += 1; });
  const go = () => {
    setHeld(undefined);
    setTimeout(() => setOut('runs=' + runs), 0);
  };
  return (
    <>
      <button data-go onClick={go}>go</button>
      <span data-out>{out()}</span>
    </>
  );
}
