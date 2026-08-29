// VIOLATION 15 of n-global-listener-accumulates — the cleanup removes a function that was never the one added.
// The registry is one the other examples already use; what is new is the way the
// removal misses. A fresh arrow is a different function, so the handler stays.
import { useEffect } from 'react';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    window.addEventListener('app:signal-15', () => onSignal());
    return () => { window.removeEventListener('app:signal-15', () => onSignal()); };
  }, [onSignal]);
  return <span data-watcher="15" />;
}

export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal-15'));
  await tick();
};
