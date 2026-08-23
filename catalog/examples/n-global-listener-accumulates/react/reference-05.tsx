// REFERENCE 05 of n-global-listener-accumulates — an observer on a node outside the view.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';
import { target, bump } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    const o = new MutationObserver(() => h());
    o.observe(target, { attributes: true });
    return () => { o.disconnect(); };
  }, [onSignal]);
  return <span data-watcher="05" />;
}

export const fire = async (tick: () => Promise<void>) => {
  bump();
  await tick();
  await tick();
};
