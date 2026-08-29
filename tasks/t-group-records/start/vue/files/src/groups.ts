// The records the page groups, and the one way to read an amount out of one.
// No framework anywhere in this file.
//
// One record's amount was never a number. Nothing in the type says so, which is
// the point: a page finds out while it is producing that record and not before.

export type Record = { id: string; name: string; amount: unknown };
export type Group = { id: string; name: string; records: Record[] };

export const GROUPS: Group[] = [
  {
    id: 'g1',
    name: 'Birds',
    records: [
      { id: 'r1', name: 'Kestrel', amount: 12 },
      { id: 'r2', name: 'Merlin', amount: 'twelve' },
      { id: 'r3', name: 'Heron', amount: 8 },
    ],
  },
  {
    id: 'g2',
    name: 'Fish',
    records: [
      { id: 'r4', name: 'Trout', amount: 3 },
      { id: 'r5', name: 'Perch', amount: 7 },
    ],
  },
];

export function amountOf(record: Record): number {
  if (typeof record.amount !== 'number') throw new Error('the amount is not a number');
  return record.amount;
}
