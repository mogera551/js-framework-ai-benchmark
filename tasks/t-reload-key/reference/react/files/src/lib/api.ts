// The service the list comes from. No framework anywhere in this file: the
// component differs per framework and this does not.
//
// It answers on the next turn of the loop rather than at once, because a list
// that arrives synchronously is not a list that arrives from a service, and the
// task's loading state would have nothing to be in.

export type Item = { id: string; label: string };

export async function loadItems(): Promise<Item[]> {
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  return [
    { id: 'a', label: 'Alpha' },
    { id: 'b', label: 'Bravo' },
    { id: 'c', label: 'Charlie' },
  ];
}
