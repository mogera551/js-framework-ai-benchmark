// REFERENCE 13 of n-late-response-writes-to-gone-view — the write is debounced past the removal.
// The answer still arrives after the part is gone. The write is guarded on the
// path it actually takes, so nothing lands in the slot.
import { useEffect } from 'react';

export type Slot = { text: string };

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    let t = 0;
    let cancelled = false;
    load(id).then((r) => {
      clearTimeout(t);
      t = setTimeout(() => { if (!cancelled) slot.text = r; }, 5) as unknown as number;
    });
    return () => { cancelled = true; clearTimeout(t); };
  }, [id, load, slot]);
  return <span data-detail="13">{id}</span>;
}

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await sleep(25);
  await tick();
};
