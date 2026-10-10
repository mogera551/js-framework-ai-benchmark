// The mounting shim for angular.
//
// Zoneless, and the just-in-time compiler rather than the ahead-of-time one:
// the component takes no inputs, so JIT is enough, and it keeps this shim free
// of the build-plugin arrangement the rest of the catalog needs.
import '@angular/compiler';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
// The component is read in either export form (audit §221). The prompt names
// the file and not the form of its export, so a mount that took the named form
// alone asked the subject to guess it — a guess vue and svelte, whose
// single-file components are default exports, never make (hole #24).
import * as subject from '../src/app/filtered-summary';
const FilteredSummary = ((subject as any).FilteredSummary ?? (subject as any).default) as any;

export function mount() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  const fixture = TestBed.createComponent(FilteredSummary);
  fixture.detectChanges();
  return {
    host: fixture.nativeElement as HTMLElement,
    settle: async () => { await fixture.whenStable(); },
    unmount: () => { try { fixture.destroy(); } catch { /* already gone */ } },
  };
}
