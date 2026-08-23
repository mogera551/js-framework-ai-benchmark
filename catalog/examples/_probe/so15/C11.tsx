// produce over an array: are length changes seen?
import { createStore, produce } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [held, setHeld] = createStore<{ rows: string[] }>({ rows: ['a'] });
  return (
    <>
      <button data-go onClick={() => setHeld(produce((s) => { s.rows.push('b'); }))}>go</button>
      <span data-out>{held.rows.length + ':' + held.rows.join('')}</span>
    </>
  );
}
