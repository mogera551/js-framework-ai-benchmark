// The service the rows come from. No framework anywhere in this file.
//
// It has one row to add and then nothing more to say, which is what a service
// usually has. It is told which round it is being asked for rather than
// counting for itself: a service with its own counter would answer a mount
// differently depending on what had been mounted before it, which is the sort
// of order-dependence this repository has already paid for once.

export type Row = { id: string; text: string };

const FIRST: Row[] = [
  { id: 'r1', text: 'Kestrel' },
  { id: 'r2', text: 'Heron' },
  { id: 'r3', text: 'Wren' },
];
const LATER: Row[] = [...FIRST, { id: 'r4', text: 'Merlin' }];

export async function loadRows(round: number): Promise<Row[]> {
  await new Promise<void>((resolve) => setTimeout(resolve, 10));
  return (round === 0 ? FIRST : LATER).map((r) => ({ ...r }));
}
