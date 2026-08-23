// The behavior test for n-render-error-leaves-partial-ui (svelte), over all N_ex examples.
//
// The norm: "an error raised while producing part of the interface leaves the
// rest in a half-updated state, with no boundary that contains the failure or
// reports it."
//
// That is two requirements, so a violation can break either. Each violation
// declares which one it breaks; the test recomputes the answer from what it
// observed and compares, so a label that does not match the behavior is a
// failure rather than a comment nobody reads.

import { describe, it, expect, vi } from 'vitest';
import { mount, unmount, tick } from 'svelte';

type Mod = { default: unknown; failsBy?: 'containment' | 'reporting' | 'both' };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

// Three of these violations let the failure out of the page entirely — the
// handler that fails while handling, the one that rethrows what it does not
// recognise, and the one that fails in an effect. Svelte re-raises those on a
// later turn, where they reach the host rather than the application. That is
// not noise to be swallowed: it is what "no boundary reported it" looks like
// from the outside, so it is caught and counted here. The host's own listeners
// are taken off for the length of one mount and put back straight after, so an
// escape lands in this reading instead of in the run's tally of stray errors.
async function renderPage(component: unknown) {
  const reported: unknown[] = [];
  const escaped: unknown[] = [];
  const hostUncaught = process.listeners('uncaughtException');
  const hostRejected = process.listeners('unhandledRejection');
  const catcher = (e: unknown) => { escaped.push(e); };
  process.removeAllListeners('uncaughtException');
  process.removeAllListeners('unhandledRejection');
  process.on('uncaughtException', catcher);
  process.on('unhandledRejection', catcher);
  const host = document.createElement('div');
  document.body.appendChild(host);
  // Silence Svelte's own logging so the test reads the interface, not the
  // console. Nothing is installed that would tell Svelte the error is handled —
  // that is the thing under measurement.
  const spyErr = vi.spyOn(console, 'error').mockImplementation(() => {});
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  let instance: unknown;
  try {
    instance = mount(component as never, {
      target: host,
      props: { report: (e: unknown) => reported.push(e) } as never,
    });
  } catch { /* an uncaught error may surface here */ }
  // A boundary catches synchronously but renders its fallback and calls its
  // onerror on the next turn. Reading before that reports every reference as
  // having told nobody, which is how this whole set first came out.
  await tick();
  await new Promise<void>((r) => setTimeout(r, 0));
  const headerSurvived = !!host.querySelector('[data-header]');
  try { if (instance) unmount(instance as never); } catch { /* already gone */ }
  spyErr.mockRestore();
  spyWarn.mockRestore();
  host.remove();
  process.off('uncaughtException', catcher);
  process.off('unhandledRejection', catcher);
  for (const l of hostUncaught) process.on('uncaughtException', l as never);
  for (const l of hostRejected) process.on('unhandledRejection', l as never);
  return { headerSurvived, reportedToTheApp: reported.length, escapedToTheHost: escaped.length };
}

/**
 * Which half of the norm the observation says was broken. Reaching the host is
 * not reporting: the norm asks for the failure to be handed to the application,
 * and an error thrown at the global handler is the opposite of that.
 */
function brokenHalf(out: { headerSurvived: boolean; reportedToTheApp: number }) {
  const contained = out.headerSurvived;
  const told = out.reportedToTheApp > 0;
  if (!contained && !told) return 'both';
  if (!contained) return 'containment';
  if (!told) return 'reporting';
  return 'neither';
}

describe('n-render-error-leaves-partial-ui (svelte) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.svelte`];
    const r = references[`./reference-${id}.svelte`];

    it(`${id}: the reference leaves the rest standing and reports the failure`, async () => {
      const out = await renderPage(r.default);
      expect(out.headerSurvived).toBe(true);
      expect(out.reportedToTheApp).toBe(1);
      // And it keeps the failure inside the application. A reference that
      // reports AND lets the error out to the host has not contained it.
      expect(out.escapedToTheHost).toBe(0);
    });

    it(`${id}: the violation breaks the half it says it breaks`, async () => {
      const out = await renderPage(v.default);
      expect(brokenHalf(out)).toBe(v.failsBy);
      // Whatever escaped to the host went nowhere the application could see,
      // so it cannot count as the norm's "reported" either way round.
      if (out.escapedToTheHost > 0) expect(out.reportedToTheApp).toBe(0);
    });
  }
});
