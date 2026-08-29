// The list the page starts with, and the order it is kept in. No framework
// anywhere in this file.

export type Item = { id: string; text: string; done: boolean };

export const ITEMS: Item[] = [
  { id: 'i1', text: 'Alpha', done: false },
  { id: 'i2', text: 'Beta', done: false },
  { id: 'i3', text: 'Gamma', done: false },
];

/** Not done first, each group in the order it was already in. */
export function sorted(items: Item[]): Item[] {
  return [...items.filter((it) => !it.done), ...items.filter((it) => it.done)];
}
