// The service the results come from. No framework anywhere in this file.
//
// IT IS SLOWER FOR A SHORTER TERM, which is not a contrivance: a broader query
// is more work. So an answer to 'a' arrives after an answer to 'ab', even
// though 'a' was asked for first. Nothing about that is unusual and nothing
// about it is under the page's control.

const BOOKS = [
  'Absalom, Absalom!',
  'Anna Karenina',
  'Anne of Green Gables',
  'Beloved',
  'Bleak House',
];

export async function search(term: string): Promise<string[]> {
  await new Promise<void>((resolve) => setTimeout(resolve, Math.max(0, 50 - term.length * 20)));
  const needle = term.toLowerCase();
  return needle === '' ? [] : BOOKS.filter((b) => b.toLowerCase().startsWith(needle));
}
