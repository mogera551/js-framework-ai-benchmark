// The service the rows come from. No framework anywhere in this file.
//
// It is asked how many rows the caller already has and answers with what the
// caller should be showing once the answer arrives — the whole list, not the
// difference. A service that kept a count of its own would answer a mount
// differently depending on what had been mounted before it, which is the sort
// of order-dependence this repository has already paid for once.

const ROWS = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta'];

export async function loadRows(have: number): Promise<string[]> {
  await new Promise<void>((resolve) => setTimeout(resolve, 10));
  return ROWS.slice(0, Math.min(have + 3, ROWS.length));
}
