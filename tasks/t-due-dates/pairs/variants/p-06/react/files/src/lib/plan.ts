// The plan and what can be done to it. No framework anywhere in this file.
//
// The logic lives here rather than in the component so that §4.5-d's pairs can
// state ONE edit each: a transformation of this file lands identically in all
// five editions.

export type Item = { id: string; text: string; due: string };

/**
 * The day the page treats as today.
 *
 * A page that read the clock would be a different page every morning, and an
 * assertion about what is already past would expire overnight. Fixing it is a
 * property of the task and not a limitation of the harness.
 */
export const TODAY = '2026-03-15';

export function add(list: Item[], text: string, due: string): Item[] {
  const id = String(list.length + 1);
  return [...list, { id, text: text.trim(), due: due.trim() }];
}

export function remove(list: Item[], id: string): Item[] {
  return list.filter((i) => i.id !== id);
}

/** Whether a date has already gone by. Nothing undated is past. */
export function overdue(due: string, today: string = TODAY): boolean {
  if (due === '') return false;
  return due < today;
}

/**
 * The plan in the order it is read in: soonest first, and everything undated
 * after everything dated, among themselves in the order they were added.
 *
 * sort() is stable, so two things due the same day stay in the order they were
 * added, and the list it is given is not disturbed.
 */
export function ordered(list: Item[]): Item[] {
  const dated = list.filter((i) => i.due !== '');
  const undated = list.filter((i) => i.due === '');
  const soonest = [...dated].sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
  return [...soonest, ...undated];
}
