// The mounting shim for angular.
//
// IT HANDS THE TRANSPORT to the assertions along with the host. A page that
// loads has to be able to fail, and a failure that depends on a network is not
// a failure a test can arrange — so src/lib/transport.ts is the seam, and an
// assertion says what the next answer is before it makes the page ask.
//
// IT ALSO MOUNTS BOTH SIDES OF THE MIGRATION. A Migration task has two trees
// that both have to run the same core acceptance set: the STARTING tree, where
// the component is declared by an NgModule and reaches *ngFor and *ngIf through
// CommonModule, and the REFERENCE, where it is standalone and uses the built-in
// control flow. A testing module configured for either one refuses the other —
// imports on a non-standalone component and declarations on a standalone one
// are both errors — so the shim asks which it has been handed.
//
// isStandalone is public API (@angular/core, since v14). Reading the component
// definition off ɵcmp would do the same job by reaching into a private field,
// and the private field is the one thing about a framework a migration task
// must not depend on.
//
// Zoneless, and the just-in-time compiler rather than the ahead-of-time one:
// the component takes no inputs, so JIT is enough.
import '@angular/compiler';
import { CommonModule } from '@angular/common';
import { isStandalone, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
// The component is read in either export form (audit §221). The prompt names
// the file and not the form of its export, so a mount that took the named form
// alone asked the subject to guess it — a guess vue and svelte, whose
// single-file components are default exports, never make (hole #24).
import * as subject from '../src/app/feed';
const Feed = ((subject as any).Feed ?? (subject as any).default) as any;
import * as transport from '../src/lib/transport';

export function mount() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule(
    isStandalone(Feed)
      ? { imports: [Feed], providers: [provideZonelessChangeDetection()] }
      : { declarations: [Feed], imports: [CommonModule], providers: [provideZonelessChangeDetection()] },
  );
  const fixture = TestBed.createComponent(Feed);
  fixture.detectChanges();
  return {
    host: fixture.nativeElement as HTMLElement,
    transport,
    settle: async () => { await fixture.whenStable(); },
    unmount: () => { try { fixture.destroy(); } catch { /* already gone */ } },
  };
}
