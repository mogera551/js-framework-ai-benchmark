// The songs of the list, in the order they are played. No framework anywhere in this file.

export type Song = { id: string; title: string };

export const SONGS: readonly Song[] = [
  { id: 's1', title: 'Harbour' },
  { id: 's2', title: 'Lanterns' },
  { id: 's3', title: 'Slow Train' },
  { id: 's4', title: 'Copper Sky' },
  { id: 's5', title: 'Last Orders' },
];

/** The songs with this one moved one place up (-1) or down (1), where there is a place for it. */
export function moved(songs: readonly Song[], id: string, by: -1 | 1): readonly Song[] {
  const from = songs.findIndex((s) => s.id === id);
  const song = songs[from];
  const other = songs[from + by];
  if (!song || !other) return songs;
  return songs.map((s) => (s === song ? other : s === other ? song : s));
}

/** The song that follows this one, the first after the last where the list is repeated, or null. */
export function after(songs: readonly Song[], id: string, repeated: boolean): string | null {
  const at = songs.findIndex((s) => s.id === id);
  return (songs[at + 1] ?? (repeated ? songs[0] : undefined))?.id ?? null;
}
