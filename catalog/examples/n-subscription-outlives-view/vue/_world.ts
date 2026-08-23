// Things that live outside any component, so a subscription to them can
// outlive one.
import { onScopeDispose, ref } from 'vue';

export const target = document.createElement('div');
document.body.appendChild(target);
let n = 0;
export const bump = () => { target.setAttribute('data-n', String(++n)); };

export const bus = new EventTarget();

export const CHANNEL = 'aoi-world';

/** A reactive value the detached-scope example watches. */
export const pulse = ref(0);

const listeners = new Set<() => void>();
export const store = {
  subscribe(fn: () => void): () => void { listeners.add(fn); return () => { listeners.delete(fn); }; },
  emit() { for (const fn of [...listeners]) fn(); },
};

/**
 * A composable that starts repeating work and leaves the caller nothing to
 * stop it with. This is the shape the twelfth example is about: the component
 * calling it has no onUnmounted to write, because it was never told there was
 * anything to tear down.
 */
export function startPolling(work: () => void) {
  setInterval(work, 5);
}

/** The same composable, tidy: it disposes itself with the scope that ran it. */
export function startPollingTidily(work: () => void) {
  const id = setInterval(work, 5) as unknown as number;
  onScopeDispose(() => { clearInterval(id); });
}
