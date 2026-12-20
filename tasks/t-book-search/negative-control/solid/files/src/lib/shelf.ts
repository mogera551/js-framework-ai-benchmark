// THE NEGATIVE CONTROL of t-book-search: the four features added the plain way, each
// answer taken as it comes. It passes the shipped tests and fails the points the core
// set alone holds: an earlier search's answer is shown whenever it arrives; a
// removal, once confirmed, takes the book out of the list it has, which a search
// asked before it can bring back; a star is set to whatever the answered press asked
// for, and a failed press puts back what that press flipped.
import { remove as removeBook, search, star as starBook, type Book } from './api';

export type Row = { id: string; title: string; starred: boolean };
export type View = { state: 'loading' | 'ready' | 'failed'; rows: Row[] };

export type Shelf = {
  open(): void;
  search(query: string): void;
  retry(): void;
  remove(id: string): void;
  toggleStar(id: string): void;
};

export const OPENING: View = { state: 'loading', rows: [] };

export function createShelf(onChange: (view: View) => void): Shelf {
  let query = '';
  let state: View['state'] = 'loading';
  let shown: Book[] = [];
  const hidden = new Set<string>();
  const stars = new Map<string, boolean>();

  const starOf = (b: Book): boolean => (stars.has(b.id) ? (stars.get(b.id) as boolean) : b.starred);
  const notify = () => onChange({
    state,
    rows: state === 'failed' ? [] : shown.filter((b) => !hidden.has(b.id)).map((b) => ({ id: b.id, title: b.title, starred: starOf(b) })),
  });

  const ask = (q: string) => {
    query = q;
    state = 'loading';
    notify();
    search(q).then(
      (books) => { shown = books; state = 'ready'; notify(); },
      () => { state = 'failed'; notify(); },
    );
  };

  return {
    open: () => ask(''),
    search: (q) => ask(q),
    retry: () => ask(query),
    remove(id) {
      hidden.add(id);
      notify();
      removeBook(id).then(
        () => { shown = shown.filter((b) => b.id !== id); hidden.delete(id); notify(); },
        () => { hidden.delete(id); notify(); },
      );
    },
    toggleStar(id) {
      const book = shown.find((b) => b.id === id);
      if (!book) return;
      const before = starOf(book);
      const value = !before;
      stars.set(id, value);
      notify();
      starBook(id, value).then(
        () => { stars.set(id, value); notify(); },
        () => { stars.set(id, before); notify(); },
      );
    },
  };
}
