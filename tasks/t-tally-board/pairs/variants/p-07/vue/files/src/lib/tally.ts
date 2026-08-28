export type Tally = { id: string; label: string; count: number };

export const START: Tally[] = [
  { id: 'a', label: 'Apples', count: 0 },
  { id: 'b', label: 'Pears', count: 0 },
];

export function bump(list: Tally[], id: string): Tally[] {
  return list.map((t) => (t.id === id ? { ...t, count: t.count + 1 } : t));
}

export function reset(list: Tally[]): Tally[] {
  return list.map((t) => ({ ...t, count: 0 }));
}

export function total(list: Tally[]): number {
  return list.reduce((sum, t) => sum + t.count, 0);
}
