// The library's shelf: every book, asked of the service when the page opens, each
// with its star. A star is changed once the service has answered.
import { useEffect, useState } from 'react';
import { search, star, type Book } from './lib/api';

export function BookShelf() {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [books, setBooks] = useState<Book[]>([]);

  useEffect(() => {
    search('').then((found) => { setBooks(found); setState('ready'); }, () => setState('failed'));
  }, []);

  const toggle = (b: Book) => {
    const starred = !b.starred;
    star(b.id, starred).then(() => setBooks((was) => was.map((x) => (x.id === b.id ? { ...x, starred } : x))));
  };

  return (
    <div data-app>
      <p data-state>{state}</p>
      <ul>
        {books.map((b) => (
          <li key={b.id} data-book>
            <span data-title>{b.title}</span>
            <span data-star-state>{b.starred ? 'starred' : 'not starred'}</span>
            <button data-star onClick={() => toggle(b)}>Star</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
