// VIOLATION 08 of n-subscription-outlives-view — an animation frame loop.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    let id = 0;
    const loop = () => { work(); id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="08" />;
}

export const trigger = async (sleep: (ms: number) => Promise<void>) => {
  await sleep(40);
};
