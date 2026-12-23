// The album's photos, in its order. No framework anywhere in this file.

export type Photo = { id: number; title: string; liked: boolean };

export const PHOTOS: readonly Photo[] = [
  { id: 1, title: 'Pier', liked: true },
  { id: 2, title: 'Dunes', liked: false },
  { id: 3, title: 'Ferry', liked: true },
  { id: 4, title: 'Gulls', liked: false },
  { id: 5, title: 'Lighthouse', liked: true },
  { id: 6, title: 'Harvest', liked: false },
];
