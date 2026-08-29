// The reference implementation of t-add-to-top for solid.
//
// A row is identified by its own id and nothing else (<For> keyed on the item's own reference), so adding a word
// at the front inserts one row and disturbs none of the others. Whatever a row
// was holding — the focus, what had been typed and not submitted — it is still
// holding.
//
// solid needs no key attribute: <For> is keyed on the reference of the item
// itself. Keeping the objects is keeping the rows.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { WORDS, type Word } from './words';

export function AddToTop(): JSX.Element {
  const [words, setWords] = createSignal<Word[]>(WORDS);
  let made = 0;

  const addToTop = () => {
    made += 1;
    setWords([{ id: `n${made}`, text: `New ${made}` }, ...words()]);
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
