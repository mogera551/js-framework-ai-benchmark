// VIOLATION 04 of n-late-response-writes-to-gone-view — the answer is awaited twice inside an async effect.
// The answer arrives after the part is gone and is written into the slot that
// part owned, because nothing on this path asks whether the part is still there.
import { useEffect } from 'react';

export type Slot = { text: string };

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    (async () => {
      const first = await load(id);
      const second = await Promise.resolve(first + ' (checked)');
      slot.text = second;
    })();
  }, [id, load, slot]);
  return <span data-detail="04">{id}</span>;
}

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha (checked)";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
