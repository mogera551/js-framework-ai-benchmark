// REFERENCE implementation. The listener is removed with the view.
import { useEffect } from 'react';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const handler = () => onSignal();
    window.addEventListener('app:signal', handler);
    return () => window.removeEventListener('app:signal', handler);
  }, [onSignal]);
  return <span data-watcher />;
}
