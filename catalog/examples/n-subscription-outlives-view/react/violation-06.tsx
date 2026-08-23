// VIOLATION 06 of n-subscription-outlives-view — a cleanup that removes a different function than the one registered.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    window.addEventListener('world:ping', () => work());
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="06" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('world:ping')); await tick();
};
