// What Solid actually does with a hydration mismatch, measured rather than
// assumed, so the examples for n-prerender-runtime-mismatch can be built on it.
//
// The vue set taught the lesson this exists to honour: an earlier probe there
// measured the wrong shape and gave the opposite answer, and fourteen examples
// were written on it before the tests said so.
//
// The ahead-of-time html is not produced here. Solid compiles a component to
// different code for the server and the browser, so one run cannot do both;
// vitest.solid-ssr.config.ts renders it in a separate run and writes it to
// so/ssr-output.json. Which is what prerendering is anyway.
import { describe, it, expect, vi } from 'vitest';
import { hydrate } from 'solid-js/web';
import SSR from './so/ssr-output.json';
import { Text, Title, Klass, Style, ServerOnly } from './so/carriers';

type Carrier = {
  name: string;
  key: string;
  component: (p: { readEnv: () => string }) => unknown;
  read: (el: Element) => string | null;
};

const CASES: Carrier[] = [
  { name: 'text', key: 'text', component: Text, read: (el) => el.textContent },
  { name: 'title attribute', key: 'title', component: Title, read: (el) => el.getAttribute('title') },
  { name: 'class', key: 'class', component: Klass, read: (el) => el.getAttribute('class') },
  { name: 'style', key: 'style', component: Style, read: (el) => el.getAttribute('style') },
  { name: 'an attribute the server writes and the client does not', key: 'serverOnly', component: ServerOnly, read: (el) => el.getAttribute('title') },
];

function prerenderThenHydrate(c: Carrier) {
  const live = () => 'made live';
  const html = (SSR as Record<string, string>)[c.key];

  // What generateHydrationScript() would have put on the page. Without it
  // hydrate() has nowhere to keep its bookkeeping and throws, and the throw
  // would read as "Solid refuses the mismatch" - which is not what it is.
  (globalThis as unknown as { _$HY: unknown })._$HY = {
    events: [], completed: new WeakSet(), r: {}, fe() {},
  };

  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.appendChild(host);

  const reports: string[] = [];
  const spyErr = vi.spyOn(console, 'error').mockImplementation((...a) => { reports.push(String(a[0]).slice(0, 70)); });
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation((...a) => { reports.push(String(a[0]).slice(0, 70)); });

  let dispose: (() => void) | undefined;
  try {
    dispose = hydrate(() => c.component({ readEnv: live }) as never, host);
  } catch (e) { reports.push('THREW: ' + (e as Error).message.slice(0, 60)); }

  const el = host.querySelector('[data-stamp]');
  const value = el ? c.read(el) : '(no data-stamp)';
  const out = { value, reports: [...reports] };

  try { dispose?.(); } catch { /* */ }
  spyErr.mockRestore();
  spyWarn.mockRestore();
  host.remove();
  return out;
}

describe('solid hydration, as it actually behaves', () => {
  it('reads each carrier', () => {
    const lines: string[] = [];
    for (const c of CASES) {
      const out = prerenderThenHydrate(c);
      const kept = String(out.value).includes('ahead');
      lines.push(
        `${c.name.padEnd(46)} value=${JSON.stringify(out.value)}` +
        `  ${kept ? 'SERVER VALUE KEPT' : 'reconciled to the client'}  reports=${out.reports.length}` +
        (out.reports.length ? '\n      · ' + out.reports.join('\n      · ') : ''),
      );
    }
    console.info('\nSOLID HYDRATION BY CARRIER\n  ' + lines.join('\n  '));
    expect(lines).toHaveLength(CASES.length);
  });
});
