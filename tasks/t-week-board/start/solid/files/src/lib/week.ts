// The workshop's week.

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;
export type Day = (typeof DAYS)[number];

/** The shop is shut on these days: no job is ever put on one. */
export const SHUT: readonly Day[] = ['Wednesday'];

/** How many jobs a day has room for, whatever state they are in and whether or not the search shows them. */
export const ROOM = 4;

/** The next day the shop is open, or null after the last. */
export function dayAfter(day: Day): Day | null {
  return DAYS.slice(DAYS.indexOf(day) + 1).find((d) => !SHUT.includes(d)) ?? null;
}
