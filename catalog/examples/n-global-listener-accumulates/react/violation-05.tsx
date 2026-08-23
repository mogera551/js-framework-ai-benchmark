// VIOLATION 05 of n-global-listener-accumulates — an observer on a node outside the view.
// Registered when the view appears and never removed, so showing the view twice
// answers one event twice.
import { useEffect } from 'react';
import { target, bump } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    const o = new MutationObserver(() => h());
    o.observe(target, { attributes: true });
    // nothing is returned, so nothing removes it
  }, [onSignal]);
  return <span data-watcher="05" />;
}

export const fire = async (tick: () => Promise<void>) => {
  bump();
  await tick();
  await tick();
};
