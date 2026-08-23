// Things that live outside any component, so a handler registered against them
// can outlast the component and accumulate across visits.

export const watched = document.createElement('div');
document.body.appendChild(watched);
let n = 0;
export const bump = () => { watched.setAttribute('data-n', String(++n)); };

export const shared = document.createElement('div');
document.body.appendChild(shared);

export const item = document.createElement('button');
item.setAttribute('data-item', '');
document.body.appendChild(item);

export const bus = new EventTarget();

export const CHANNEL = 'aoi-signals';

const listeners = new Set<() => void>();
export const store = {
  subscribe(fn: () => void): () => void { listeners.add(fn); return () => { listeners.delete(fn); }; },
  emit() { for (const fn of [...listeners]) fn(); },
};

export const plugins: Array<() => void> = [];
export const runPlugins = () => { for (const p of [...plugins]) p(); };

export const named = new Map<string, () => void>();
export const runNamed = () => { for (const p of [...named.values()]) p(); };
let seq = 0;
export const freshKey = () => `w${++seq}`;

/**
 * A helper that registers a global listener and hands the caller nothing to
 * remove it with. The component calling it returns no teardown because it was
 * never told there was anything to undo.
 */
export function listenForSignal(h: () => void) {
  window.addEventListener('app:signal', h);
}

/** The same helper, tidy: it hands back the removal, and $effect runs it. */
export function listenForSignalTidily(h: () => void) {
  window.addEventListener('app:signal', h);
  return () => window.removeEventListener('app:signal', h);
}
