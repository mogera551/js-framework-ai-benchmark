// VIOLATION 12 of n-global-listener-accumulates — a listener given an abort signal that the cleanup never fires.
// Registered when the view appears and not removed by the cleanup
// that tries to remove it, so showing the view twice
// answers one event twice.
import { useEffect } from 'react';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    const ac = new AbortController();
    window.addEventListener('app:signal', h, { signal: ac.signal });
    return () => { void ac; /* the controller is discarded instead of aborted */ };
  }, [onSignal]);
  return <span data-watcher="12" />;
}

export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal'));
  await tick();
};
