// VIOLATION 09 of n-global-listener-accumulates — an entry pushed onto a registry outside the view.
// Registered when the view appears and never removed, so showing the view twice
// answers one event twice.
import { useEffect } from 'react';
import { plugins, runPlugins } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    plugins.push(h);
    // nothing is returned, so nothing removes it
  }, [onSignal]);
  return <span data-watcher="09" />;
}

export const fire = async (tick: () => Promise<void>) => {
  runPlugins();
  await tick();
};
