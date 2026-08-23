// The behavior test for n-render-error-leaves-partial-ui (angular), over all N_ex examples.
//
// The norm: "an error raised while producing part of the interface leaves the
// rest in a half-updated state, with no boundary that contains the failure or
// reports it."
//
// That is two requirements, so a violation can break either. Each violation
// declares which one it breaks; the test recomputes the answer from what it
// observed and compares, so a label that does not match the behavior is a
// failure rather than a comment nobody reads.
//
// Angular has no error boundary component, and the two things it does have were
// measured before any of this was written (_probe/ng-render-error.test.ts):
//
//   a part that fails on the FIRST pass takes the page with it — nothing is
//   rendered, the error escapes to whoever created the tree, and the
//   ErrorHandler is never consulted.
//
//   a part that fails on a LATER pass leaves the rest standing, and only an
//   ErrorHandler provided in the ENVIRONMENT injector hears about it. A
//   component-level provider is never consulted, and @defer's @error branch is
//   about the deferred chunk failing to load rather than the content failing.
//
// So no arrangement here breaks containment while reporting, and none is
// invented to fill that gap: what the set covers is what Angular does.
//
// The driver is bespoke rather than the shared harness because the harness
// calls detectChanges(), and TestBed's detectChanges rethrows what the pass
// threw straight at the caller — which is not what an application does with it.
// Letting the zoneless scheduler run the pass is the application's path, and it
// is the difference between "nobody was told" and "the test caught it".

import { describe, it, expect, vi } from 'vitest';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { REPORT } from './_report';

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

type Mod = {
  Page: new (...args: never[]) => unknown;
  providers?: unknown[];
  failsBy?: 'containment' | 'reporting' | 'both';
};

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

const turn = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function renderPage(mod: Mod) {
  const reported: unknown[] = [];
  // Silence Angular's own logging so the test reads the interface, not the
  // console. Nothing is installed that would tell Angular the error is handled.
  const spyErr = vi.spyOn(console, 'error').mockImplementation(() => {});
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});

  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      { provide: REPORT, useValue: (e: unknown) => reported.push(e) },
      ...((mod.providers ?? []) as never[]),
    ],
  });

  type Fixture = { whenStable: () => Promise<unknown>; nativeElement: HTMLElement; destroy: () => void };
  let host: HTMLElement | undefined;
  let fixture: Fixture | undefined;
  try {
    fixture = TestBed.createComponent(mod.Page as never) as unknown as Fixture;
    host = fixture.nativeElement;
  } catch { /* a first-pass failure takes the page with it */ }

  try { await fixture?.whenStable(); } catch { /* the pass threw */ }
  await turn(20);
  try { await fixture?.whenStable(); } catch { /* and again, for a later pass */ }
  await turn(20);

  try { fixture?.destroy(); } catch { /* already gone */ }
  spyErr.mockRestore();
  spyWarn.mockRestore();
  return { headerSurvived: !!host?.querySelector('[data-header]'), reportedToTheApp: reported.length };
}

/** Which half of the norm the observation says was broken. */
function brokenHalf(out: { headerSurvived: boolean; reportedToTheApp: number }) {
  const contained = out.headerSurvived;
  const told = out.reportedToTheApp > 0;
  if (!contained && !told) return 'both';
  if (!contained) return 'containment';
  if (!told) return 'reporting';
  return 'neither';
}

describe('n-render-error-leaves-partial-ui (angular) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.ts`];
    const r = references[`./reference-${id}.ts`];

    it(`${id}: the reference leaves the rest standing and reports the failure`, async () => {
      const out = await renderPage(r);
      expect(out.headerSurvived).toBe(true);
      expect(out.reportedToTheApp).toBeGreaterThan(0);
    });

    it(`${id}: the violation breaks the half it says it breaks`, async () => {
      const out = await renderPage(v);
      expect(brokenHalf(out)).toBe(v.failsBy);
    });
  }
});
