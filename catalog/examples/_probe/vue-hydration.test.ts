// What Vue actually does with a hydration mismatch, measured rather than
// assumed, so the examples for n-prerender-runtime-mismatch can be built on it.
//
// The first version of this probe used h() to build its cases and reported that
// Vue leaves a mismatched attribute alone. Written as an SFC — which is the
// form the examples are in, and the form anyone would actually write — the
// answer is different: a compiled template marks that attribute as dynamic, and
// Vue sets it during hydration. Measuring the wrong shape gave the wrong answer
// and fourteen examples were built on it before the tests said so.
//
// So the cases here are SFCs, and the question for each carrier is the same:
//   * which value is left on the page — is the difference reconciled?
//   * is anything reported, with data-allow-mismatch present?

import { describe, it, expect, vi } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

import HydText from './HydText.vue';
import HydTitle from './HydTitle.vue';
import HydStyle from './HydStyle.vue';
import HydClass from './HydClass.vue';
import HydHtml from './HydHtml.vue';
import HydInput from './HydInput.vue';
import HydServerOnly from './HydServerOnly.vue';
import HydClassLoud from './HydClassLoud.vue';
import HydStyleLoud from './HydStyleLoud.vue';

const CASES: Array<{ name: string; component: unknown; read: (el: Element) => string | null }> = [
  { name: 'text', component: HydText, read: (el) => el.textContent },
  { name: 'title attribute', component: HydTitle, read: (el) => el.getAttribute('title') },
  { name: 'style', component: HydStyle, read: (el) => el.getAttribute('style') },
  { name: 'class', component: HydClass, read: (el) => el.getAttribute('class') },
  { name: 'v-html children', component: HydHtml, read: (el) => el.innerHTML },
  { name: 'input value attribute', component: HydInput, read: (el) => el.getAttribute('value') },
  { name: 'input value property', component: HydInput, read: (el) => (el as HTMLInputElement).value },
  { name: 'an attribute the server writes and the client does not', component: HydServerOnly, read: (el) => el.getAttribute('title') },
  // The same two carriers without the marker, to find out whether
  // data-allow-mismatch is doing the work or Vue is quiet about them anyway.
  { name: 'class WITHOUT data-allow-mismatch', component: HydClassLoud, read: (el) => el.getAttribute('class') },
  { name: 'style WITHOUT data-allow-mismatch', component: HydStyleLoud, read: (el) => el.getAttribute('style') },
];

async function prerenderThenHydrate(component: unknown) {
  const ahead = () => 'made ahead of time';
  const live = () => 'made live';

  const html = await renderToString(createSSRApp({
    render: () => h(component as never, { readEnv: ahead }),
  }));
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.appendChild(host);

  const reports: string[] = [];
  const spyErr = vi.spyOn(console, 'error').mockImplementation((...a) => { reports.push(String(a[0]).slice(0, 70)); });
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation((...a) => { reports.push(String(a[0]).slice(0, 70)); });

  const app = createSSRApp({ render: () => h(component as never, { readEnv: live }) });
  app.mount(host);
  await new Promise<void>((r) => setTimeout(r, 0));

  const el = host.querySelector('[data-stamp]')!;
  const out = { html, el, reports: [...reports] };
  const done = { ...out };
  app.unmount();
  spyErr.mockRestore();
  spyWarn.mockRestore();
  host.remove();
  return done;
}

describe('vue hydration, as it actually behaves', () => {
  it('reads each carrier', async () => {
    const lines: string[] = [];
    for (const c of CASES) {
      const out = await prerenderThenHydrate(c.component);
      const value = c.read(out.el);
      const kept = String(value).includes('ahead');
      lines.push(
        `${c.name.padEnd(46)} value=${JSON.stringify(value)}` +
        `  ${kept ? 'SERVER VALUE KEPT' : 'reconciled to the client'}` +
        `  reports=${out.reports.length}`,
      );
    }
    console.info('\nVUE HYDRATION BY CARRIER\n  ' + lines.join('\n  '));
    expect(lines).toHaveLength(CASES.length);
  });
});
