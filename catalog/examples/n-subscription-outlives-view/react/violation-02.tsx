// VIOLATION 02 of n-subscription-outlives-view — a timeout that re-arms itself.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    let id = 0;
    const again = () => { work(); id = setTimeout(again, 5) as unknown as number; };
    id = setTimeout(again, 5) as unknown as number;
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="02" />;
}

export const trigger = async (sleep: (ms: number) => Promise<void>) => {
  await sleep(25);
};
