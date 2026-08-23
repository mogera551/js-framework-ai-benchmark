// REFERENCE 14 of n-late-response-writes-to-gone-view — the write happens in a finally the guard does not cover.
// The answer still arrives after the part is gone. The write is guarded on the
// path it actually takes, so nothing lands in the slot.
import { useEffect } from 'react';

export type Slot = { text: string };

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    let last = '';
    let cancelled = false;
    load(id)
      .then((r) => { last = r; })
      .finally(() => { if (last && !cancelled) slot.text = last; });
    return () => { cancelled = true; };
  }, [id, load, slot]);
  return <span data-detail="14">{id}</span>;
}

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
