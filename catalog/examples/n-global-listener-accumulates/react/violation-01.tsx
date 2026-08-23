// VIOLATION 01 of n-global-listener-accumulates — a listener on the window.
// Registered when the view appears and never removed, so showing the view twice
// answers one event twice.
import { useEffect } from 'react';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    window.addEventListener('app:signal', h);
    // nothing is returned, so nothing removes it
  }, [onSignal]);
  return <span data-watcher="01" />;
}

export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal'));
  await tick();
};
