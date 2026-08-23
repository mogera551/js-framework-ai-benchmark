// VIOLATION 05 of n-subscription-outlives-view — a mutation observer on a node outside the view.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';
import { target } from './_world';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const o = new MutationObserver(() => work());
    o.observe(target, { attributes: true });
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="05" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  target.setAttribute('data-n', String(Date.now())); await tick(); await tick();
};
