// VIOLATION 10 of n-global-listener-accumulates — a keyed registry entry under a key that is fresh each visit.
// Registered when the view appears and never removed, so showing the view twice
// answers one event twice.
import { useEffect } from 'react';
import { named, runNamed, freshKey } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    named.set(freshKey(), h);
    // nothing is returned, so nothing removes it
  }, [onSignal]);
  return <span data-watcher="10" />;
}

export const fire = async (tick: () => Promise<void>) => {
  runNamed();
  await tick();
};
