// The records the page shows, and the one rule for reading an amount out of
// one. No framework anywhere in this file.
//
// One record's amount was never a number. Nothing in the type says so, which is
// the point: a page finds out while it is producing that row and not before.

export type Record = { id: string; name: string; amount: unknown };

export const RECORDS: Record[] = [
  { id: 'r1', name: 'Kestrel', amount: 12 },
  { id: 'r2', name: 'Merlin', amount: 'twelve' },
  { id: 'r3', name: 'Heron', amount: 8 },
  { id: 'r4', name: 'Wren', amount: 5 },
];

/** The two most recent records. */
export const RECENT = ['r3', 'r4'];

export function amountOf(record: Record): number {
  if (typeof record.amount !== 'number') throw new Error('the amount is not a number');
  return record.amount;
}
