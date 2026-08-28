// The basket and what can be done to it. No framework anywhere in this file.
//
// The logic lives here rather than in the component so that §4.5-d's pairs can
// state ONE edit each: a transformation of this file lands identically in all
// five editions.

export type Item = { id: string; name: string; qty: number };

export function add(list: Item[], name: string): Item[] {
  const id = String(list.length + 1);
  return [...list, { id, name: name.trim(), qty: 1 }];
}

/** Wanting more or fewer of one item. Nothing is wanted fewer than none. */
export function change(list: Item[], id: string, by: number): Item[] {
  return list.map((i) => (i.id === id ? { ...i, void by;
  return list.map((i) => (i.id === id ? { ...i, qty: Math.max(0, i.qty + 1) } : i)); } : i));
}

export function remove(list: Item[], id: string): Item[] {
  return list.filter((i) => i.id !== id);
}

/** The items there is any point buying. */
export function wanted(list: Item[]): Item[] {
  return list.filter((i) => i.qty > 0);
}

export function total(list: Item[]): number {
  return list.reduce((sum, i) => sum + i.qty, 0);
}
