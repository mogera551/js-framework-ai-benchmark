// REFERENCE 01 of n-subscription-outlives-view — a repeating timer.
// Started for this part of the interface and stopped with it.
import { useEffect } from 'react';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const id = setInterval(work, 5);
    return () => { clearInterval(id); };
  }, [onWork]);
  return <span data-ticker="01" />;
}

export const trigger = async (sleep: (ms: number) => Promise<void>) => {
  await sleep(25);
};
