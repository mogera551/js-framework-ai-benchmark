// How the page finds out where it is. No framework anywhere in this file.
//
// Output made ahead of time is made where there is no page, so this answers
// differently in the two places. That is the whole of what a prerender boundary
// is, said in three lines.

export function readEnv(): string {
  return typeof window === 'undefined' ? 'made ahead of time' : 'made live';
}

/** The class the stamp wears for a given value. */
export function classFor(value: string): string {
  return value.replace(/ /g, '-');
}
