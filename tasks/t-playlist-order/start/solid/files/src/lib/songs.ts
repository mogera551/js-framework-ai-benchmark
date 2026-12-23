// The songs of the list, in the order they are played. No framework anywhere in this file.

export type Song = { id: string; title: string };

export const SONGS: readonly Song[] = [
  { id: 's1', title: 'Harbour' },
  { id: 's2', title: 'Lanterns' },
  { id: 's3', title: 'Slow Train' },
  { id: 's4', title: 'Copper Sky' },
  { id: 's5', title: 'Last Orders' },
];
