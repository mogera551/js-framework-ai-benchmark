// REFERENCE 03 of n-late-response-writes-to-gone-view — the answer passes through two steps of a chain.
// The answer still arrives after the part is gone. The write is guarded on the
// path it actually takes, so nothing lands in the slot.
import { useEffect } from 'react';

export type Slot = { text: string };

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    let cancelled = false;
    load(id).then((r) => r + ' (formatted)').then((r) => { if (!cancelled) slot.text = r; });
    return () => { cancelled = true; };
  }, [id, load, slot]);
  return <span data-detail="03">{id}</span>;
}

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha (formatted)";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
