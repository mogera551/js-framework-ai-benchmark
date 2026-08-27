// The list the page starts with, and the three ways of looking at it. No
// framework anywhere in this file.

export type Item = { id: string; text: string; done: boolean };
export type Which = 'all' | 'active' | 'done';

export const ITEMS: Item[] = [
  { id: 'a1', text: 'Post the letter', done: true },
  { id: 'b2', text: 'Water the plants', done: false },
  { id: 'c3', text: 'Call the bank', done: false },
];
