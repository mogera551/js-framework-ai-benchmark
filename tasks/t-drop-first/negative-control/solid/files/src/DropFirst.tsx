// NOT A DELIVERABLE. The negative control for t-drop-first in solid: the rows
// are identified by their POSITION (<Index>, which is keyed by the position) and nothing else is changed. The
// framework is told the second row is still the second row after the first word
// goes, so it keeps the second box where it is and changes the word beside it.
// What was written beside Beta ends up beside Gamma. That is
// n-list-row-state-follows-wrong-row exactly.
//
// The one thing changed is <For> to <Index>. In solid that IS the key, so the
// change is the same one line the other four make and no larger.
import { createSignal, Index } from 'solid-js';
import type { JSX } from 'solid-js';

export function DropFirst(): JSX.Element {
  const [words, setWords] = createSignal<string[]>(['Alpha', 'Beta', 'Gamma']);

  return (
    <div data-app>
      <button data-drop onClick={() => setWords(words().slice(1))}>Drop first</button>
      <ul>
        <Index each={words()}>{(word) => (
          <li data-row>
            <span data-word>{word()}</span>
            <input data-note />
          </li>
        )}</Index>
      </ul>
    </div>
  );
}
