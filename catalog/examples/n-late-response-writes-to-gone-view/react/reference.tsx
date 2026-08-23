// REFERENCE implementation. A part that has been removed does not write.
import { useEffect } from 'react';

export type Slot = { text: string };

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    let gone = false;
    load(id).then((r) => { if (!gone) slot.text = r; });
    return () => { gone = true; };
  }, [id, load, slot]);
  return <span data-detail>{id}</span>;
}
