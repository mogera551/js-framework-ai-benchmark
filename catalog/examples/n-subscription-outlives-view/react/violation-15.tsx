// VIOLATION 15 of n-subscription-outlives-view — an async iterator the view stops reading but never closes.
// Started for this part of the interface and still running after it is gone.
import { useEffect } from 'react';

let notify: (() => void) | null = null;

/** Yields once each time the world says so. */
async function* source(): AsyncGenerator<string> {
  for (;;) {
    await new Promise<void>((r) => { notify = r; });
    yield 'tick';
  }
}

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    void (async () => {
      for await (const _ of source()) { void _; onWork(); }
    })();
    // and nothing ever stops the loop reading it
  }, [onWork]);
  return <span data-ticker="15" />;
}

export const trigger = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  void sleep;
  notify?.();
  await tick();
  await tick();
};
