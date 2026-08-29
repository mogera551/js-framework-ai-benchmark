// The runtime-route reading for n-render-error-leaves-partial-ui (vue).
//
// Its own behavior test silences console.error so it can read the interface
// rather than the log, so the stderr sweep cannot see what Vue said for that
// norm. This probe mounts the same fourteen pairs with the console watched
// instead of silenced, and with no app.config.errorHandler installed — putting
// one there is the application saying it has handled the error, which is the
// thing under measurement.
import { describe, it, expect, vi } from 'vitest';
import { createApp, h } from 'vue';

type Mod = { default: unknown };

const base = '../n-render-error-leaves-partial-ui/vue';
const violations = import.meta.glob<Mod>('../n-render-error-leaves-partial-ui/vue/violation-*.vue', { eager: true });
const references = import.meta.glob<Mod>('../n-render-error-leaves-partial-ui/vue/reference-*.vue', { eager: true });

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

// One message is written by the examples themselves — variant 13 reports its
// caught failure to the console on purpose — and is not something Vue said.
const OURS = 'boundary caught';

function diagnosticsWhileRendering(component: unknown) {
  const seen: string[] = [];
  const keep = (...a: unknown[]) => {
    const msg = a.map((x) => (x instanceof Error ? `Error: ${x.message}` : String(x))).join(' ').slice(0, 100);
    if (!msg.startsWith(OURS)) seen.push(msg);
  };
  const spyErr = vi.spyOn(console, 'error').mockImplementation(keep);
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation(keep);

  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp({ render: () => h(component as never, { report: () => {} }) });
  try { app.mount(host); } catch { /* an uncaught error may surface here */ }
  try { app.unmount(); } catch { /* already torn down */ }

  spyErr.mockRestore();
  spyWarn.mockRestore();
  host.remove();
  return seen;
}

describe('runtime route for n-render-error-leaves-partial-ui (vue)', () => {
  it('counts the development-mode diagnostics for each of the fourteen pairs', () => {
    let vWith = 0;
    let rWith = 0;
    const messages = new Set<string>();
    for (const id of ids) {
      const v = diagnosticsWhileRendering(violations[`${base}/violation-${id}.vue`].default);
      const r = diagnosticsWhileRendering(references[`${base}/reference-${id}.vue`].default);
      if (v.length) vWith += 1;
      if (r.length) rWith += 1;
      for (const m of [...v, ...r]) messages.add(m);
    }
    console.info(
      `\nVUE RENDER-ERROR RUNTIME ROUTE\nviolations with a diagnostic: ${vWith}/14` +
      `\nreferences with a diagnostic: ${rWith}/14\ndistinct messages:\n  ` + [...messages].join('\n  '),
    );
    // The instrument has to be able to see something: an uncaught render error
    // is logged by Vue in development.
    expect(vWith).toBeGreaterThan(0);
  });
});
