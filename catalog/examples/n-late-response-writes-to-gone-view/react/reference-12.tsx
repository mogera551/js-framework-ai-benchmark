// REFERENCE 12 of n-late-response-writes-to-gone-view — the answer arrives from an async iterator.
// The answer still arrives after the part is gone. The write is guarded on the
// path it actually takes, so nothing lands in the slot.
import { useEffect } from 'react';

export type Slot = { text: string };

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    let cancelled = false;
    (async () => {
      async function* stream() { yield await load(id); }
      for await (const r of stream()) { if (!cancelled) slot.text = r; }
    })();
    return () => { cancelled = true; };
  }, [id, load, slot]);
  return <span data-detail="12">{id}</span>;
}

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
