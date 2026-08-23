// REFERENCE 10 of n-late-response-writes-to-gone-view — the answer is written on the next animation frame.
// The answer still arrives after the part is gone. The write is guarded on the
// path it actually takes, so nothing lands in the slot.
import { useEffect } from 'react';

export type Slot = { text: string };

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    let cancelled = false;
    load(id).then((r) => { requestAnimationFrame(() => { if (!cancelled) slot.text = r; }); });
    return () => { cancelled = true; };
  }, [id, load, slot]);
  return <span data-detail="10">{id}</span>;
}

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await sleep(40);
  await tick();
};
