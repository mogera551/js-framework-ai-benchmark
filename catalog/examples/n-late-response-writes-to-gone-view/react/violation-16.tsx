// VIOLATION 16 of n-late-response-writes-to-gone-view — the guard is read when the request is made, not when the answer lands.
// The guard exists and is the right guard. It is consulted before the removal
// can have happened, so the answer is written into the slot the part owned.
import { useEffect } from 'react';

export type Slot = { text: string };

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    let cancelled = false;
    const alive = !cancelled;                  // read here, where it cannot yet be false
    load(id).then((r) => { if (alive) slot.text = r; });
    return () => { cancelled = true; };
  }, [id, load, slot]);
  return <span data-detail="16">{id}</span>;
}

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
