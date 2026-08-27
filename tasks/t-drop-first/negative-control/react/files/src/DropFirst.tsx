// NOT A DELIVERABLE. The negative control for t-drop-first in react: the rows
// are identified by their POSITION (key={i}) and nothing else is changed. The
// framework is told the second row is still the second row after the first word
// goes, so it keeps the second box where it is and changes the word beside it.
// What was written beside Beta ends up beside Gamma. That is
// n-list-row-state-follows-wrong-row exactly.
import { useState } from 'react';

export function DropFirst() {
  const [words, setWords] = useState<string[]>(['Alpha', 'Beta', 'Gamma']);

  return (
    <div data-app>
      <button data-drop onClick={() => setWords(words.slice(1))}>Drop first</button>
      <ul>
        {words.map((word, i) => (
          <li key={i} data-row>
            <span data-word>{word}</span>
            <input data-note />
          </li>
        ))}
      </ul>
    </div>
  );
}
