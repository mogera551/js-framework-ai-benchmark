// Things that live outside any view, so a subscription to them can outlive one.
export const target = document.createElement('div');
document.body.appendChild(target);

export const bus = new EventTarget();

export const mq = window.matchMedia('(min-width: 1px)');

export const CHANNEL = 'aoi-world';

const listeners = new Set<() => void>();
export const store = {
  subscribe(fn: () => void): () => void { listeners.add(fn); return () => { listeners.delete(fn); }; },
  emit() { for (const fn of [...listeners]) fn(); },
};

const channel = new MessageChannel();
export const port = { a: channel.port1, b: channel.port2 };
