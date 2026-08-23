// VIOLATION 01 of n-subscription-outlives-view — a repeating timer.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const id = setInterval(work, 5);
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="01" />;
}

export const trigger = async (sleep: (ms: number) => Promise<void>) => {
  await sleep(25);
};
