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

type Mod = {
  Page: new (...args: never[]) => unknown;
  providers?: unknown[];
  failsBy?: 'containment' | 'reporting' | 'both';
};

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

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
      expect(references[`./reference-${i}.ts`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  for (const id of published) {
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
