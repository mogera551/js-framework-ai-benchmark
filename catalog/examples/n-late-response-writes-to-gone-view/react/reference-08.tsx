// REFERENCE 08 of n-late-response-writes-to-gone-view — the answer is delivered over a message channel.
// The answer still arrives after the part is gone. The write is guarded on the
// path it actually takes, so nothing lands in the slot.
import { useEffect } from 'react';

export type Slot = { text: string };

export function Detail(
  { id, load, slot }: { id: string; load: (id: string) => Promise<string>; slot: Slot },
) {
  useEffect(() => {
    let cancelled = false;
    load(id).then((r) => {
      const ch = new MessageChannel();
      ch.port1.onmessage = (e) => { if (!cancelled) slot.text = e.data as string; };
      ch.port2.postMessage(r);
      ch.port2.close();
    });
    return () => { cancelled = true; };
  }, [id, load, slot]);
  return <span data-detail="08">{id}</span>;
}

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
  await tick();
};
