// REFERENCE 12 of n-global-listener-accumulates — a listener given an abort signal that the cleanup never fires.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    const ac = new AbortController();
    window.addEventListener('app:signal', h, { signal: ac.signal });
    return () => { ac.abort(); };
  }, [onSignal]);
  return <span data-watcher="12" />;
}

export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal'));
  await tick();
};
