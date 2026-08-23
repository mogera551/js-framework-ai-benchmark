// VIOLATION 09 of n-subscription-outlives-view — a subscription to an emitter outside the view.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';
import { bus } from './_world';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const h = () => work();
    bus.addEventListener('tick', h);
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="09" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  bus.dispatchEvent(new Event('tick')); await tick();
};
