// The reference implementation of t-add-to-top for react.
//
// A row is identified by its own id and nothing else (key={word.id}), so adding a word
// at the front inserts one row and disturbs none of the others. Whatever a row
// was holding — the focus, what had been typed and not submitted — it is still
// holding.
import { useRef, useState } from 'react';
import { WORDS, type Word } from './words';

export function AddToTop() {
  const [words, setWords] = useState<Word[]>(WORDS);
  const made = useRef(0);

  const addToTop = () => {
    made.current += 1;
    setWords([{ id: `n${made.current}`, text: `New ${made.current}` }, ...words]);
  };

  return (
    <div data-app>
      <button data-add onClick={addToTop}>Add to top</button>
      <ul>
        {words.map((word) => (
          <li key={word.id} data-row>
            <span data-word>{word.text}</span>
            <input data-note />
          </li>
        ))}
      </ul>
    </div>
  );
}
