// REFERENCE 08 of n-global-listener-accumulates — a message port left listening.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';
import { port } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    port.b.addEventListener('message', h);
    port.b.start();
    return () => { port.b.removeEventListener('message', h); };
  }, [onSignal]);
  return <span data-watcher="08" />;
}

export const fire = async (tick: () => Promise<void>) => {
  port.a.postMessage('x');
  await tick();
  await tick();
};
