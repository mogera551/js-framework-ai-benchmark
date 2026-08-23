// REFERENCE 10 of n-global-listener-accumulates — a keyed registry entry under a key that is fresh each visit.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';
import { named, runNamed, freshKey } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    const key = freshKey();
    named.set(key, h);
    return () => { named.delete(key); };
  }, [onSignal]);
  return <span data-watcher="10" />;
}

export const fire = async (tick: () => Promise<void>) => {
  runNamed();
  await tick();
};
