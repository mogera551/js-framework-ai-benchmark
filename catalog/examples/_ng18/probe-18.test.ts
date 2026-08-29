// The same candidates under Angular 18, so the two readings can be compared.
//
// Each side writes its reading next to the candidates, so the comparison is a
// file the suite can check rather than two console outputs somebody once put
// side by side. Regenerate with:
//   npx vitest run --config vitest.angular-jit.config.ts ng18-boundary
//   npx vitest run --config _ng18/vitest.config.ts probe-18
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Type, provideExperimentalZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SUBJECTS, CANARY } from '../_probe/ng18/subjects';
import { readCandidate, type Driver } from '../_probe/ng18/read';

const here = dirname(fileURLToPath(import.meta.url));
const mods = import.meta.glob<{ Candidate: Type<unknown> }>('../_probe/ng18/C*.ts', { eager: true });

// Zoneless was still called experimental in 18. The mode is the same one; only
// the name moved, and naming it here rather than in the shared protocol keeps
// the two sides doing the same thing.
const driver: Driver = {
  create(component) {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideExperimentalZonelessChangeDetection()] });
    const fixture = TestBed.createComponent(component as Type<unknown>);
    fixture.detectChanges();
    return {
      host: fixture.nativeElement as HTMLElement,
      destroy: () => fixture.destroy(),
      settle: async () => { try { await fixture.whenStable(); } catch { /* a pass may throw */ } },
    };
  },
};

describe('angular version-boundary candidates under Angular 18', () => {
  it('reads each candidate, and shows first that it is reading Angular 18', async () => {
    const out: string[] = [];
    const reading: Record<string, string> = {};
    for (const s of [CANARY, ...SUBJECTS]) {
      const mod = mods[`../_probe/ng18/${s.key}.ts`];
      const line = await readCandidate(mod.Candidate, s, driver);
      reading[s.key] = line;
      out.push(`${s.key} | ${s.what.padEnd(62)} | ${line}`);
    }
    console.info('\nANGULAR 18\n' + out.join('\n'));
    writeFileSync(join(here, '../_probe/ng18/reading-18.json'), JSON.stringify(reading, null, 2) + '\n');
    // The canary first: a run that cannot tell the versions apart is not a
    // reading of this norm, whatever the lines below it say.
    expect(reading.C00).toContain('18.x');
    expect(out).toHaveLength(15);
  }, 120_000);
});
