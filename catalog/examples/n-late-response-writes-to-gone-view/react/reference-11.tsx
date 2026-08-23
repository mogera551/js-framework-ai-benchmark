// REFERENCE 11 of n-late-response-writes-to-gone-view — the write goes through a callback held in a box.
// The answer still arrives after the part is gone. The write is guarded on the
// path it actually takes, so nothing lands in the slot.
import { useEffect } from 'react';

export type Slot = { text: string };

type Box = { write: ((r: string) => void) | null };

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    const box: Box = { write: (r) => { slot.text = r; } };
    load(id).then((r) => { box.write?.(r); });
    return () => { box.write = null; };
  }, [id, load, slot]);
  return <span data-detail="11">{id}</span>;
}

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
