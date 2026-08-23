// Drives one pair and reads one string out of it. Shared by both version
// workspaces so that the only difference between the runs is the Vue beneath.
import { createApp, h, ref } from 'vue';
import type { Pair } from './_pairs';

export async function readUnderThisVersion(component: unknown, pair: Pair): Promise<string> {
  const host = document.createElement('div');
  document.body.appendChild(host);

  const quantity = ref(2);
  const exposed: Record<string, unknown> = {};

  const app = createApp({
    render: () =>
      h(component as never, {
        quantity: quantity.value,
        ref: (instance: unknown) => { if (instance) Object.assign(exposed, instance as object); },
      }),
  });
  app.config.warnHandler = () => {};

  try {
    app.mount(host);

    if (pair.driver === 'prop') {
      quantity.value = 5;
      await new Promise<void>((r) => setTimeout(r, 0));
      return host.querySelector('[data-out]')!.textContent ?? '';
    }

    const drive = exposed.drive as (() => void) | undefined;
    const read = exposed.read as (() => unknown) | undefined;
    if (typeof drive !== 'function' || typeof read !== 'function') return '(the pair exposed no driver)';
    // A tick between calls: two writes in one tick are one flush, and a watcher
    // that fires once would look like a watcher told to fire once.
    for (let i = 0; i < (pair.times ?? 1); i += 1) {
      drive();
      await new Promise<void>((r) => setTimeout(r, 0));
    }
    return String(read());
  } finally {
    try { app.unmount(); } catch { /* already gone */ }
    host.remove();
  }
}
