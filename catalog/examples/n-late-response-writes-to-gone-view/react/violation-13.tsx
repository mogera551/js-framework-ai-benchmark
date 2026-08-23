// VIOLATION 13 of n-late-response-writes-to-gone-view — the write is debounced past the removal.
// The answer arrives after the part is gone and is written into the slot that
// part owned, because nothing on this path asks whether the part is still there.
import { useEffect } from 'react';

export type Slot = { text: string };

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    let t = 0;
    load(id).then((r) => {
      clearTimeout(t);
      t = setTimeout(() => { slot.text = r; }, 5) as unknown as number;
    });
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
