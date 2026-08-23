// VIOLATION 09 of n-late-response-writes-to-gone-view — the request is shared through an in-flight table.
// The answer arrives after the part is gone and is written into the slot that
// part owned, because nothing on this path asks whether the part is still there.
import { useEffect } from 'react';

export type Slot = { text: string };

const inflight = new Map<string, Promise<string>>();

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    let p = inflight.get(id);
    if (!p) { p = load(id); inflight.set(id, p); }
    p.then((r) => { slot.text = r; });
  }, [id, load, slot]);
  return <span data-detail="09">{id}</span>;
}

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
