// VIOLATION 08 of n-global-listener-accumulates — a message port left listening.
// Registered when the view appears and never removed, so showing the view twice
// answers one event twice.
import { useEffect } from 'react';
import { port } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    port.b.addEventListener('message', h);
    port.b.start();
    // nothing is returned, so nothing removes it
  }, [onSignal]);
  return <span data-watcher="08" />;
}

export const fire = async (tick: () => Promise<void>) => {
  port.a.postMessage('x');
  await tick();
  await tick();
};
