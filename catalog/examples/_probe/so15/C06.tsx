// A read inside batch(), after a write in the same batch.
import { createSignal, batch } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [n, setN] = createSignal(1);
  const [out, setOut] = createSignal('');
  const go = () => {
    batch(() => {
      setN(2);
      setOut('inside=' + n());
    });
  };
  return (
    <>
      <button data-go onClick={go}>go</button>
      <span data-out>{out()}</span>
    </>
  );
}
