// The habits and their week. No framework anywhere in this file.

export type Habit = { id: number; name: string; days: boolean[] };

const FREE = [false, false, false, false, false, false, false];

const next = (habits: Habit[]): number => habits.reduce((most, h) => Math.max(most, h.id), 0) + 1;

export const added = (habits: Habit[], name: string): Habit[] => [...habits, { id: next(habits), name, days: FREE }];

export const turned = (habits: Habit[], id: number, day: number): Habit[] =>
  habits.map((h) => (h.id === id ? { ...h, days: h.days.map((d, i) => (i === day ? !d : d)) } : h));

export const cleared = (habits: Habit[]): Habit[] => habits.map((h) => ({ ...h, days: FREE }));

export const done = (h: Habit): string => `${h.days.filter(Boolean).length} of 7`;

/** The most days one straight after another. */
export const bestRun = (h: Habit): number =>
  h.days.reduce(({ run, best }, d) => ({ run: d ? run + 1 : 0, best: Math.max(best, d ? run + 1 : 0) }), { run: 0, best: 0 }).best;

/** The habits a string holds, none for an empty store, or null where it holds something else. */
export function parse(raw: string | null): Habit[] | null {
  if (raw === null) return [];
  try {
    const held: unknown = JSON.parse(raw);
    return Array.isArray(held) ? (held as Habit[]) : null;
  } catch {
    return null;
  }
}
