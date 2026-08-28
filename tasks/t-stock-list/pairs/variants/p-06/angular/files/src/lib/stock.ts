// The stock list and what can be done to it. No framework anywhere in this
// file, and no version of one either.
//
// THIS IS THE PART A MIGRATION DOES NOT TOUCH. What moves between the previous
// version's API and the current one is the component; the list and the work on
// it are the same before and after. That is also what lets §4.5-d's pairs state
// ONE edit each: a transformation of this file lands identically in all five
// editions.

export type Item = { id: string; name: string; count: number; inStock: boolean };
export type Filter = 'all' | 'in' | 'out';

/**
 * Put something on the list, or refuse to.
 *
 * §4.1's L2 names input validation among the things this level is: a name of
 * nothing but spaces is not a name, and a count below nothing is not a count.
 * Either refusal gives back the list that was handed in.
 */
export function add(list: Item[], name: string, count: number): Item[] {
  const trimmed = name.trim();
  if (trimmed === '' || !Number.isFinite(count) || count < 0) return list;
  const id = String(list.length + 1);
  return [...list, { id, name: trimmed, count, inStock: true }];
}

export function rename(list: Item[], id: string, name: string): Item[] {
  const trimmed = name.trim();
  if (trimmed === '') return list;
  return list.map((i) => (i.id === id ? { ...i, name: trimmed } : i));
}

export function remove(list: Item[], id: string): Item[] {
  return list.filter((i) => i.id !== id);
}

/** In stock becomes out of stock, and out of stock becomes in stock. */
export function toggle(list: Item[], id: string): Item[] {
  return list.map((i) => {
    if (i.id !== id) return i;
    return { ...i, inStock: !i.inStock };
  });
}

/**
 * What the filter shows. A VIEW of the list and never the list itself: a filter
 * that edited what it filtered would have nothing to give back when it was
 * cleared.
 */
export function shown(list: Item[], filter: Filter): Item[] {
  if (filter === 'in') return list.filter((i) => i.inStock);
  if (filter === 'out') return list.filter((i) => !i.inStock);
  return list;
}
