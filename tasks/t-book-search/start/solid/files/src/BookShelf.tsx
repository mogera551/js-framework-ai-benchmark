// The library's shelf: every book, asked of the service when the page opens, each
// with its star. A star is changed once the service has answered.
import { createSignal, For, onMount } from 'solid-js';
import type { JSX } from 'solid-js';
import { search, star, type Book } from './lib/api';

export function BookShelf(): JSX.Element {
  const [state, setState] = createSignal<'loading' | 'ready' | 'failed'>('loading');
  const [books, setBooks] = createSignal<Book[]>([]);

  onMount(() => {
    search('').then((found) => { setBooks(found); setState('ready'); }, () => setState('failed'));
  });

  const toggle = (b: Book) => {
    const starred = !b.starred;
    star(b.id, starred).then(() => setBooks((was) => was.map((x) => (x.id === b.id ? { ...x, starred } : x))));
  };

  return (
    <div data-app>
      <p data-state>{state()}</p>
      <ul>
        <For each={books()}>{(b) => (
          <li data-book>
            <span data-title>{b.title}</span>
            <span data-star-state>{b.starred ? 'starred' : 'not starred'}</span>
            <button data-star onClick={() => toggle(b)}>Star</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
