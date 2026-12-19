// The service the rows come from. No framework anywhere in this file.
//
// It sends the same three rows back in a different order each round, which is
// what a ranking does and is not a contrivance. It is told which round it is
// being asked for rather than counting for itself: a service with its own
// counter would answer a mount differently depending on what had been mounted
// before it, which is the sort of order-dependence this repository has already
// paid for once.

export type Row = { id: string; text: string };

const ROWS: Row[] = [
  { id: 'r1', text: 'Kestrel' },
  { id: 'r2', text: 'Heron' },
  { id: 'r3', text: 'Wren' },
];

const ORDERS = [[0, 1, 2], [2, 0, 1], [1, 2, 0]];

export async function loadRows(round: number): Promise<Row[]> {
  await new Promise<void>((resolve) => setTimeout(resolve, 10));
  return ORDERS[round % ORDERS.length]!.map((i) => ROWS[i]!);
}
