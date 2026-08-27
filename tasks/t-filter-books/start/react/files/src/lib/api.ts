// The service the books come from. No framework anywhere in this file.
//
// IT IS SLOWER FOR A BROADER CATEGORY, which is not a contrivance: more books
// is more work. So a question about "all" answers after a question about
// "fiction" that was asked later, and nothing about that ordering is under the
// page's control.

export type Book = { title: string; category: string; year: number };
export type Category = 'all' | 'fiction' | 'poetry';
export type Order = 'title' | 'year';

const BOOKS: Book[] = [
  { title: 'Beloved', category: 'fiction', year: 1987 },
  { title: 'Bleak House', category: 'fiction', year: 1853 },
  { title: 'The Waste Land', category: 'poetry', year: 1922 },
  { title: 'Ode to a Nightingale', category: 'poetry', year: 1819 },
];

const DELAY: Record<Category, number> = { all: 40, fiction: 5, poetry: 5 };

export async function fetchBooks(category: Category, order: Order): Promise<string[]> {
  await new Promise<void>((resolve) => setTimeout(resolve, DELAY[category]));
  const kept = category === 'all' ? BOOKS : BOOKS.filter((b) => b.category === category);
  const sorted = [...kept].sort((a, b) =>
    order === 'title' ? a.title.localeCompare(b.title) : a.year - b.year);
  return sorted.map((b) => b.title);
}
