// VIOLATION 04 of n-subscription-outlives-view — a listener on the document.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const h = () => work();
    document.addEventListener('world:ping', h);
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="04" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  document.dispatchEvent(new Event('world:ping')); await tick();
};
