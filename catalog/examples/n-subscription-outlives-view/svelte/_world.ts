// Things that live outside any component, so a subscription to them can
// outlive one.

export const watched = document.createElement('div');
document.body.appendChild(watched);
let n = 0;
export const bump = () => { watched.setAttribute('data-n', String(++n)); };

export const bus = new EventTarget();

export const CHANNEL = 'aoi-world';

const listeners = new Set<() => void>();
export const store = {
  subscribe(fn: () => void): () => void { listeners.add(fn); return () => { listeners.delete(fn); }; },
  emit() { for (const fn of [...listeners]) fn(); },
};

/**
 * A helper that starts repeating work and hands the caller nothing to stop it
 * with. This is the shape the twelfth example is about: the component calling
 * it returns no teardown because it was never told there was anything to tear
 * down.
 */
export function startPolling(work: () => void) {
  setInterval(work, 5);
}

/** The same helper, tidy: it hands back the teardown, and $effect runs it. */
export function startPollingTidily(work: () => void) {
  const id = setInterval(work, 5);
  return () => clearInterval(id);
}
