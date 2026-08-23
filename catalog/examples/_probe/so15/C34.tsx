// A signal holding a function, set through the updater form.
import { createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const first = () => 'first';
  const second = () => 'second';
  // The initial value is passed directly: createSignal does not treat a function
  // argument as an updater - only the setter does, which is what this candidate
  // is about.
  const [held, setHeld] = createSignal<() => string>(first);
  return (
    <>
      <button data-go onClick={() => setHeld(() => second)}>go</button>
      <span data-out>{typeof held() + ':' + String(typeof held() === 'function' ? held()() : held())}</span>
    </>
  );
}
