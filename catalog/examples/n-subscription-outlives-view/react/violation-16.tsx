// VIOLATION 16 of n-subscription-outlives-view — an entry left in a registry that a shared pump walks.
// Started for this part of the interface and still running after it is gone.
import { useEffect } from 'react';

/** Everything that wants a turn when the pump runs. */
const pump = new Set<() => void>();

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    pump.add(work);
    // and nothing ever takes it out again
  }, [onWork]);
  return <span data-ticker="16" />;
}

export const trigger = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  void sleep;
  for (const work of [...pump]) work();
  await tick();
};
