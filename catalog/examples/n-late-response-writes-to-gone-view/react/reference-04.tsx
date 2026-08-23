// REFERENCE 04 of n-late-response-writes-to-gone-view — the answer is awaited twice inside an async effect.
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
      const first = await load(id);
      const second = await Promise.resolve(first + ' (checked)');
      if (!cancelled) slot.text = second;
    })();
    return () => { cancelled = true; };
  }, [id, load, slot]);
  return <span data-detail="04">{id}</span>;
}

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha (checked)";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
