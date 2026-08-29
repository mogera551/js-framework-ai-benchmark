// The reference implementation of t-drop-first for react.
//
// The rows are identified by the word itself (key={word}), so when the first word
// goes the framework keeps each remaining row where it is — box and all — and
// what was written stays beside the word it was written beside.
import { useState } from 'react';

export function DropFirst() {
  const [words, setWords] = useState<string[]>(['Alpha', 'Beta', 'Gamma']);

  return (
    <div data-app>
      <button data-drop onClick={() => setWords(words.slice(1))}>Drop first</button>
      <ul>
        {words.map((word, i) => (
          <li key={word} data-row>
            <span data-word>{word}</span>
            <input data-note />
          </li>
        ))}
      </ul>
    </div>
  );
}
