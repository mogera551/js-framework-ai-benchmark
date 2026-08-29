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

const violations = import.meta.glob<Mod>('./violation-*.vue', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.vue', { eager: true });

// §5.2-I: the conformance SAMPLE is "the first N_ex valid examples in the order
// the catalog publishes them", frozen with the catalog (§9-4). It is not the count
// of files present: examples authored beyond it are the SURPLUS the repair route
// promotes from, sized by n_surplus and ordered by example_order, both registered
// in catalog/classification.json. Asserting the file count is N_ex would make the
// surplus unauthorable by the test that has to validate it.
const N_EX = 14;
const idOf = (k: string) => k.slice(k.lastIndexOf('-') + 1, k.lastIndexOf('.'));
const published = Object.keys(violations).sort().map(idOf);   // byte-wise = example_order
const sample = published.slice(0, N_EX);
const surplus = published.slice(N_EX);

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
  it('the conformance sample is the first N_ex in the published order', () => {
    expect(published.length).toBeGreaterThanOrEqual(N_EX);
    expect(sample).toHaveLength(N_EX);
    expect(Object.keys(references)).toHaveLength(published.length);
  });

  it('every authored example is paired with a reference, surplus included', () => {
    // §5.2-I promotes "the next VALID example" in the published order, so the
    // surplus is validated here beside the sample rather than at the moment the
    // repair route reaches for it and finds out.
    for (const i of published) {
      expect(references[`./reference-${i}.vue`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  for (const id of published) {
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
