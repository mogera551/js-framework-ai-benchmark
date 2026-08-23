// Drives one version-boundary candidate and reads one string out of it.
//
// Both version workspaces use this, so that the only difference between the two
// runs is the Vue underneath. A reader that differed between the two would be
// measuring itself.
import { createApp, h, ref } from 'vue';
import type { Candidate } from './vue-subjects';

export async function readCandidate(c: Candidate): Promise<string> {
  const host = document.createElement('div');
  document.body.appendChild(host);

  const quantity = ref(2);
  const exposed: Record<string, unknown> = {};
  let error = '';

  const app = createApp({
    render: () =>
      h(c.Subject as never, {
        quantity: quantity.value,
        ref: (instance: unknown) => {
          if (instance) Object.assign(exposed, instance as object);
        },
      }),
  });
  app.config.errorHandler = (e) => { error = `THREW: ${(e as Error).message}`; };
  app.config.warnHandler = () => {};

  try {
    app.mount(host);
    const el = () => host.querySelector('[data-out]');

    if (c.driver === 'prop') {
      quantity.value = 5;
      await new Promise<void>((r) => setTimeout(r, 0));
    }

    if (c.driver === 'expose') {
      const drive = exposed[c.drive!] as (() => void) | undefined;
      if (typeof drive !== 'function') return 'THREW: the candidate exposed no driver';
      // A tick between calls: two writes in one tick are one flush, and a
      // watcher that fires once would look like a watcher told to fire once.
      for (let i = 0; i < (c.times ?? 1); i += 1) {
        drive();
        await new Promise<void>((r) => setTimeout(r, 0));
      }
    }

    await new Promise<void>((r) => setTimeout(r, 0));
    if (error) return error;

    const target = el();
    if (!target) return '(no data-out)';

    switch (c.driver) {
      case 'prop':
      case 'text':
        return target.textContent ?? '';
      case 'expose': {
        const read = exposed[c.readExposed!] as (() => unknown) | undefined;
        return typeof read === 'function' ? String(read()) : '(no reader)';
      }
      case 'html':
        return JSON.stringify(target.innerHTML);
      case 'attr':
        return JSON.stringify(target.getAttribute(c.attr!));
      case 'attrPresence':
        return target.hasAttribute(c.attr!) ? 'the attribute is there' : 'the attribute is not there';
      default:
        return '(unknown driver)';
    }
  } catch (e) {
    return `THREW: ${(e as Error).message}`;
  } finally {
    try { app.unmount(); } catch { /* already gone */ }
    host.remove();
  }
}
