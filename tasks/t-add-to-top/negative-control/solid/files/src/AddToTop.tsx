// NOT A DELIVERABLE. The negative control for t-add-to-top in solid: when the
// list changes, EVERY ROW IS GIVEN A NEW ID (the ids are re-issued in setWords) and nothing else is
// changed. A row's identity is rebuilt along with the list, so every row is
// thrown away and made again, and what they were holding is not carried across.
// The focus does not go to the wrong row — it goes nowhere, and the typed text
// goes with it. That is n-list-row-interaction-lost exactly.
//
// The changing part is on the ITEM and not in the key expression, and that is
// measured rather than stylistic. A key that mixed in the length of the list bit
// react, vue, svelte and solid and did NOT bite angular: angular computes the
// track key for the views it already has by calling the expression again against
// current state, so both sides read length 4 and nothing is rebuilt. An id
// stored on the item cannot be recomputed.
//
// solid needs no key attribute: <For> is keyed on the item's own reference, and
// re-issuing the ids builds new objects, so a row is a new row for the same
// reason it is in the other four.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { WORDS, type Word } from './words';

export function AddToTop(): JSX.Element {
  const [words, setWords] = createSignal<Word[]>(WORDS);
  let made = 0;

  const addToTop = () => {
    made += 1;
    const next = [{ id: `n${made}`, text: `New ${made}` }, ...words()];
    setWords(next.map((w, i) => ({ ...w, id: `row-${i}-${w.text}` })));
  };

  return (
    <div data-app>
      <button data-add onClick={addToTop}>Add to top</button>
      <ul>
        <For each={words()}>{(word) => (
          <li data-row>
            <span data-word>{word.text}</span>
            <input data-note />
          </li>
        )}</For>
      </ul>
    </div>
  );
}
