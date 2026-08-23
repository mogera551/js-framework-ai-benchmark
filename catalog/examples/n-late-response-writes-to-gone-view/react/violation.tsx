// VIOLATION of n-late-response-writes-to-gone-view.
// The request writes its answer into the slot this part owns whenever it
// arrives, including after the part has been removed, so the answer to a
// question nobody is asking any more lands in shared state.
import { useEffect } from 'react';

export type Slot = { text: string };

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    load(id).then((r) => { slot.text = r; });
  }, [id, load, slot]);
  return <span data-detail>{id}</span>;
}
