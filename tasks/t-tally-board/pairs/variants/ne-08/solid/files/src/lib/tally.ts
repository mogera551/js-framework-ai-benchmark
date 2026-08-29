// The tallies and what can be done to them. No framework anywhere in this file.
//
// The logic lives here rather than in the component so that §4.5-d's pairs can
// state ONE edit each: a transformation of this file lands identically in all
// five editions. A task whose logic is in the component needs five edits to
// state a single transformation, which tasks/t-note-list has to do.

export type Tally = { id: string; label: string; count: number };

export const START: Tally[] = [
  { id: 'a', label: 'Apples', count: 0 },
  { id: 'b', label: 'Pears', count: 0 },
  { id: 'c', label: 'Plums', count: 0 },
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
