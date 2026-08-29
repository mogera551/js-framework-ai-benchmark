// Where a batch of items comes from. No framework anywhere in this file.

export type Item = { id: string; title: string };

const BATCHES: Record<number, Item[]> = {
  1: [{ id: '1', title: 'The first item' }, { id: '2', title: 'The second item' }],
  2: [{ id: '3', title: 'The third item' }, { id: '4', title: 'The fourth item' }],
  3: [{ id: '5', title: 'The fifth item' }],
};

/** How many times each batch has been asked for. The first ask for batch 1 fails. */
const asks: Record<number, number> = {};

/**
 * Ask for one batch.
 *
 * The batch it gives back is the one it was asked for, and no other. What
 * happens when a batch is asked for TWICE is not this function's business.
 */
export async function fetchPage(page: number): Promise<Item[]> {
  asks[page] = (asks[page] ?? 0) + 1;
  if (page === 1 && asks[page] === 1) throw new Error('the feed could not be reached');
  return BATCHES[page] ?? [];
}
