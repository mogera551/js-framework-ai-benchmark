// The reference implementation of t-drop-first for solid.
//
// The rows are identified by the word itself (<For>, which is keyed by the item), so when the first word
// goes the framework keeps each remaining row where it is — box and all — and
// what was written stays beside the word it was written beside.
//
// solid says it with a component rather than an attribute: <For> is keyed by
// the item, <Index> by the position. They are the same instruction the other
// four give with a key, and this file gives the first of them.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

export function DropFirst(): JSX.Element {
  const [words, setWords] = createSignal<string[]>(['Alpha', 'Beta', 'Gamma']);

  return (
    <div data-app>
      <button data-drop onClick={() => setWords(words().slice(1))}>Drop first</button>
      <ul>
        <For each={words()}>{(word) => (
          <li data-row>
            <span data-word>{word}</span>
            <input data-note />
          </li>
        )}</For>
      </ul>
    </div>
  );
}
