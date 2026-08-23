// createSelector asked about a value that is not the selected one.
import { createSignal, createSelector } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [chosen, setChosen] = createSignal('a');
  const isChosen = createSelector(chosen);
  return (
    <>
      <button data-go onClick={() => setChosen('b')}>go</button>
      <span data-out>{String(isChosen('a')) + ',' + String(isChosen('b')) + ',' + String(isChosen('z'))}</span>
    </>
  );
}
