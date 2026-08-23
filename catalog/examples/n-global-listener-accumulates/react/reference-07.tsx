// REFERENCE 07 of n-global-listener-accumulates — a broadcast channel left open.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';
import { CHANNEL } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    const ch = new BroadcastChannel(CHANNEL);
    ch.onmessage = () => h();
    return () => { ch.close(); };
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
