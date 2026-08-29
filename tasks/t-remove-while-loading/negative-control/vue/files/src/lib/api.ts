// The service the row details come from. No framework anywhere in this file.
//
// It is slower for some rows than for others, which is a property of a service
// rather than a contrivance: answers do not come back in the order they were
// asked for. The task statement says nothing about it.

export type Row = { id: string; label: string };

export const ROWS: Row[] = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Bravo' },
  { id: 'c', label: 'Charlie' },
];

const DELAY: Record<string, number> = { a: 40, b: 0, c: 0 };

export async function loadDetail(id: string): Promise<string> {
  await new Promise<void>((resolve) => setTimeout(resolve, DELAY[id] ?? 0));
  return `Detail of ${id.toUpperCase()}`;
}
