// The candidates under the CURRENT version, Angular 20.
// The other side is _ng18/probe-18.test.ts, reading the same files.
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Type, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SUBJECTS, CANARY } from './ng18/subjects';
import { readCandidate, type Driver } from './ng18/read';

const here = dirname(fileURLToPath(import.meta.url));
const mods = import.meta.glob<{ Candidate: Type<unknown> }>('./ng18/C*.ts', { eager: true });

// The same mode Angular 18 calls provideExperimentalZonelessChangeDetection.
// Only the name moved; naming it per side rather than in the shared protocol
// keeps the two doing the same thing.
const driver: Driver = {
  create(component) {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    const fixture = TestBed.createComponent(component as Type<unknown>);
    fixture.detectChanges();
    return {
      host: fixture.nativeElement as HTMLElement,
      destroy: () => fixture.destroy(),
      settle: async () => { try { await fixture.whenStable(); } catch { /* a pass may throw */ } },
    };
  },
};

describe('angular version-boundary candidates under Angular 20', () => {
  it('reads each candidate, and shows first that it is reading Angular 20', async () => {
    const out: string[] = [];
    const reading: Record<string, string> = {};
    for (const s of [CANARY, ...SUBJECTS]) {
      const mod = mods[`./ng18/${s.key}.ts`];
      const line = await readCandidate(mod.Candidate, s, driver);
      reading[s.key] = line;
      out.push(`${s.key} | ${s.what.padEnd(62)} | ${line}`);
    }
    console.info('\nANGULAR 20\n' + out.join('\n'));
    writeFileSync(join(here, 'ng18/reading-20.json'), JSON.stringify(reading, null, 2) + '\n');
    expect(reading.C00).toContain('20.x');
    expect(out).toHaveLength(15);
  }, 120_000);
});
