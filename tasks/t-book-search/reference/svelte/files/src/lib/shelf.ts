// What the page shows of the library, and every rule about the answers it waits for.
// No framework anywhere in this file: each framework's component renders the view
// this hands it and passes the reader's actions in.
//
// THE RULES, each one an answer that can arrive at the wrong moment:
//   - only the latest search is shown; an answer to an earlier one never is, and
//     while the latest is waiting the list goes on showing what it showed;
//   - Retry asks the latest query again;
//   - a removal hides the book at once; a book whose removal is waiting or done is
//     never shown, whatever answer still holds it; a removal that fails shows it
//     again wherever the latest answer has it;
//   - a star flips at once; while any star of a book is waiting the book shows what
//     its latest press asked for; once none is, it shows the star the service most
//     recently confirmed, or the latest answer's where none was confirmed.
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
  let asked = 0;
  let state: View['state'] = 'loading';
  let shown: Book[] = [];
  const hidden = new Set<string>();
  const confirmed = new Map<string, boolean>();
  const pressed = new Map<string, { value: boolean; waiting: number }>();

  const starOf = (b: Book): boolean => {
    const p = pressed.get(b.id);
    if (p && p.waiting > 0) return p.value;
    return confirmed.has(b.id) ? (confirmed.get(b.id) as boolean) : b.starred;
  };
  const notify = () => onChange({
    state,
    rows: state === 'failed' ? [] : shown.filter((b) => !hidden.has(b.id)).map((b) => ({ id: b.id, title: b.title, starred: starOf(b) })),
  });

  const ask = (q: string) => {
    query = q;
    const n = ++asked;
    state = 'loading';
    notify();
    search(q).then(
      (books) => { if (n !== asked) return; shown = books; state = 'ready'; notify(); },
      () => { if (n !== asked) return; state = 'failed'; notify(); },
    );
  };

  return {
    open: () => ask(''),
    search: (q) => ask(q),
    retry: () => ask(query),
    remove(id) {
      hidden.add(id);
      notify();
      removeBook(id).then(() => notify(), () => { hidden.delete(id); notify(); });
    },
    toggleStar(id) {
      const book = shown.find((b) => b.id === id);
      if (!book) return;
      const value = !starOf(book);
      const p = pressed.get(id) ?? { value, waiting: 0 };
      pressed.set(id, { value, waiting: p.waiting + 1 });
      notify();
      const settle = (ok: boolean) => {
        const now = pressed.get(id)!;
        pressed.set(id, { ...now, waiting: now.waiting - 1 });
        if (ok) confirmed.set(id, value);
        notify();
      };
      starBook(id, value).then(() => settle(true), () => settle(false));
    },
  };
}
