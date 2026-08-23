// VIOLATION 03 of n-subscription-outlives-view — a listener on the window.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const h = () => work();
    window.addEventListener('world:ping', h);
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="03" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('world:ping')); await tick();
};
