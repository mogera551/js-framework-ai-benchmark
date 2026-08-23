// Things that live outside any view, so a handler registered against them can
// outlast the view and accumulate across visits.

export const target = document.createElement('div');
document.body.appendChild(target);
let n = 0;
export const bump = () => { target.setAttribute('data-n', String(++n)); };

export const shared = document.createElement('div');
document.body.appendChild(shared);

export const item = document.createElement('button');
item.setAttribute('data-item', '');
document.body.appendChild(item);

export const bus = new EventTarget();

export const mq = window.matchMedia('(min-width: 1px)');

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

const channel = new MessageChannel();
export const port = { a: channel.port1, b: channel.port2 };
