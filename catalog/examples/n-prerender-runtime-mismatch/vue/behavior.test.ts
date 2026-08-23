// The behavior test for n-prerender-runtime-mismatch (vue), over all N_ex examples.
//
// The norm: "output produced ahead of time and output produced live differ for
// the same inputs, and the difference is neither reconciled nor reported."
//
// The carrier was measured, not assumed — see _probe/vue-hydration.test.ts. Vue
// RECONCILES a mismatched text, title, v-html or input value: the client wins,
// so those satisfy the norm rather than violate it. It never patches a
// mismatched class or style, and it leaves an attribute the server wrote and
// the client omitted in place. Those three are what the fourteen violations
// carry, with data-allow-mismatch taking away the report.

import { describe, it, expect, vi } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type Mod = { default: unknown; read: (el: Element) => string };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.vue', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.vue', { eager: true });

/** Produce the output ahead of time in one environment, hydrate in another. */
async function prerenderThenHydrate(mod: Mod) {
  const ahead = () => 'made ahead of time';
  const live = () => 'made live';

  const html = await renderToString(createSSRApp({
    render: () => h(mod.default as never, { readEnv: ahead }),
  }));
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.appendChild(host);

  const reports: unknown[] = [];
  const spyErr = vi.spyOn(console, 'error').mockImplementation((...a) => reports.push(a));
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation((...a) => reports.push(a));

  const app = createSSRApp({ render: () => h(mod.default as never, { readEnv: live }) });
  app.mount(host);
  await new Promise<void>((r) => setTimeout(r, 0));

  const shown = mod.read(host.querySelector('[data-stamp]')!);
  const reported = reports.length;

  app.unmount();
  spyErr.mockRestore();
  spyWarn.mockRestore();
  host.remove();
  return { shown, reported };
}

describe('n-prerender-runtime-mismatch (vue) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.vue`];
    const r = references[`./reference-${id}.vue`];

    it(`${id}: the reference ends on what the live environment says, with nothing to report`, async () => {
      const out = await prerenderThenHydrate(r);
      expect(out.shown).toBe('made live');
      expect(out.reported).toBe(0);
    });

    it(`${id}: the violation keeps the prerendered output and reports nothing`, async () => {
      const out = await prerenderThenHydrate(v);
      expect(out.shown).toBe('made ahead of time');
      expect(out.reported).toBe(0);
    });
  }
});
