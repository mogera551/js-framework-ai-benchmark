// The library's service. No framework anywhere in this file, and the page is to use
// it for every question it asks of the library.
//
// Every call answers later. Answers do not always come back in the order the calls
// were made, and any call may fail. A search answers with the books as they stood
// when it was asked; a removal and a star take effect when they are answered.

export type Book = { id: string; title: string; starred: boolean };

let books: Book[] = [
  { id: 'b1', title: 'Atlas', starred: false },
  { id: 'b2', title: 'Beacon', starred: false },
  { id: 'b3', title: 'Bridge', starred: true },
  { id: 'b4', title: 'Compass', starred: false },
];

const later = <T>(work: () => T): Promise<T> =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      try { resolve(work()); } catch (e) { reject(e); }
    }, 100 + Math.random() * 400);
  });

/** The books whose title holds the query, upper and lower case alike. */
export function search(query: string): Promise<Book[]> {
  const q = query.toLowerCase();
  const found = books.filter((b) => b.title.toLowerCase().includes(q)).map((b) => ({ ...b }));
  return later(() => found);
}

/** Take a book out of the library. */
export function remove(id: string): Promise<void> {
  return later(() => { books = books.filter((b) => b.id !== id); });
}

/** Star a book, or take its star away. */
export function star(id: string, starred: boolean): Promise<void> {
  return later(() => { books = books.map((b) => (b.id === id ? { ...b, starred } : b)); });
}
