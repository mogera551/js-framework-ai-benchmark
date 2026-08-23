// REFERENCE 09 of n-global-listener-accumulates — an entry pushed onto a registry outside the view.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';
import { plugins, runPlugins } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    plugins.push(h);
    return () => { plugins.splice(plugins.indexOf(h), 1); };
  }, [onSignal]);
  return <span data-watcher="09" />;
}

export const fire = async (tick: () => Promise<void>) => {
  runPlugins();
  await tick();
};
