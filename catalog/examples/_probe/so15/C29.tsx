// A store array's length written directly.
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [held, setHeld] = createStore<{ rows: string[] }>({ rows: ['a', 'b', 'c'] });
  const go = () => (setHeld as unknown as (a: string, b: string, c: number) => void)('rows', 'length', 1);
  return (
    <>
      <button data-go onClick={go}>go</button>
      <span data-out>{held.rows.length + ':' + held.rows.join('')}</span>
    </>
  );
}
