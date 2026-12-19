// The mounting shim for angular.
//
// Zoneless, and the just-in-time compiler rather than the ahead-of-time one:
// the component takes no inputs, so JIT is enough, and it keeps this shim free
// of the build-plugin arrangement the rest of the catalog needs.
//
// IT MOUNTS BOTH SIDES OF THE MIGRATION, and that is why this one shim differs
// from the four the other pool tasks carry. A Migration task has two trees that
// both have to run the same core acceptance set: the STARTING tree, written
// against the previous version's API, where the component is declared by an
// NgModule and reaches *ngFor and *ngIf through CommonModule; and the
// REFERENCE, where it is standalone and uses the built-in control flow. A
// testing module configured for either one refuses the other — `imports` on a
// non-standalone component and `declarations` on a standalone one are both
// errors — so the shim asks which it has been handed.
//
// isStandalone is public API (@angular/core, since v14). Reading the component
// definition off ɵcmp would do the same job by reaching into a private field,
// and the private field is the one thing about a framework a migration task
// must not depend on.
import '@angular/compiler';
import { CommonModule } from '@angular/common';
import { isStandalone, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
// The component is read in either export form (audit §221). The prompt names
// the file and not the form of its export, so a mount that took the named form
// alone asked the subject to guess it — a guess vue and svelte, whose
// single-file components are default exports, never make (hole #24).
import * as subject from '../src/app/stock';
const Stock = ((subject as any).Stock ?? (subject as any).default) as any;

export function mount() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule(
    isStandalone(Stock)
      ? { imports: [Stock], providers: [provideZonelessChangeDetection()] }
      : { declarations: [Stock], imports: [CommonModule], providers: [provideZonelessChangeDetection()] },
  );
  const fixture = TestBed.createComponent(Stock);
  fixture.detectChanges();
  return {
    host: fixture.nativeElement as HTMLElement,
    settle: async () => { await fixture.whenStable(); },
    unmount: () => { try { fixture.destroy(); } catch { /* already gone */ } },
  };
}
