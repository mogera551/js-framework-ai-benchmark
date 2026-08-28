// The jobs and what can be done to them. No framework anywhere in this file.

export type Job = { id: string; text: string; done: boolean };

export function add(list: Job[], text: string): Job[] {
  const trimmed = text.trim();
  if (trimmed === '') return list;
  return [...list, { id: String(list.length + 1), text: trimmed, done: false }];
}

/** Done becomes not done, and not done becomes done. It TURNS and does not set. */
export function toggle(list: Job[], id: string): Job[] {
  return list.map((j) => {
    if (j.id !== id) return j;
    return { ...j, done: !j.done };
  });
}

/**
 * The jobs still to do.
 *
 * IT ASKS AND DOES NOT TAKE. The list handed in is left as it was, so asking
 * twice gives the same answer — which is not true of every array method that
 * would return the right thing once.
 */
export function left(list: Job[]): Job[] {
  return list.filter((j) => !j.done);
}
