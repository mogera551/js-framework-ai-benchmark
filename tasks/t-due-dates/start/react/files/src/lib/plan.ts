// The plan and what can be done to it. No framework anywhere in this file.

export type Item = { id: string; text: string };

/**
 * The day the page treats as today.
 *
 * A page that read the clock would be a different page every morning, and an
 * assertion about what is already past would expire overnight. Fixing it is a
 * property of the task and not a limitation of the harness.
 */
export const TODAY = '2026-03-15';

export function add(list: Item[], text: string): Item[] {
  const id = String(list.length + 1);
  return [...list, { id, text: text.trim() }];
}

export function remove(list: Item[], id: string): Item[] {
  return list.filter((i) => i.id !== id);
}
