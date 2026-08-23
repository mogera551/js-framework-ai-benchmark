// REFERENCE 06 of n-subscription-outlives-view — a cleanup that removes a different function than the one registered.
// Started for this part of the interface and stopped with it.
import { useEffect } from 'react';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const h = () => work();
    window.addEventListener('world:ping', h);
    return () => { window.removeEventListener('world:ping', h); };
  }, [onWork]);
  return <span data-ticker="06" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('world:ping')); await tick();
};
