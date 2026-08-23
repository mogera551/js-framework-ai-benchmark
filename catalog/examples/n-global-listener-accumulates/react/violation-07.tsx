// VIOLATION 07 of n-global-listener-accumulates — a broadcast channel left open.
// Registered when the view appears and never removed, so showing the view twice
// answers one event twice.
import { useEffect } from 'react';
import { CHANNEL } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    const ch = new BroadcastChannel(CHANNEL);
    ch.onmessage = () => h();
    // nothing is returned, so nothing removes it
  }, [onSignal]);
  return <span data-watcher="07" />;
}

export const fire = async (tick: () => Promise<void>) => {
  const out = new BroadcastChannel('aoi-signals');
  out.postMessage('x');
  out.close();
  await tick();
  await tick();
};
