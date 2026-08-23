// A store array written over by a shorter one.
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [held, setHeld] = createStore<{ rows: string[] }>({ rows: ['a', 'b', 'c'] });
  return (
    <>
      <button data-go onClick={() => setHeld('rows', ['x'])}>go</button>
      <span data-out>{held.rows.length + ':' + held.rows.join('')}</span>
    </>
  );
}
