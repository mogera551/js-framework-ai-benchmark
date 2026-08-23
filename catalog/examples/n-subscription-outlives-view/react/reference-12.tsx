// REFERENCE 12 of n-subscription-outlives-view — a media query listener.
// Started for this part of the interface and stopped with it.
import { useEffect } from 'react';
import { mq } from './_world';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const h = () => work();
    mq.addEventListener('change', h);
    return () => { mq.removeEventListener('change', h); };
  }, [onWork]);
  return <span data-ticker="12" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  mq.dispatchEvent(new Event('change')); await tick();
};
