// The mounting shim for angular.
//
// IT HANDS THE STORE to the assertions along with the host. What survives
// between one page and the next is the whole point of this task, so an
// assertion has to be able to empty the store before it starts and to put
// something in it the page did not write — which is the case a store meets in
// the field, since it outlives the version that wrote it.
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
import * as subject from '../src/app/sync';
const Sync = ((subject as any).Sync ?? (subject as any).default) as any;
import * as store from '../src/lib/store';

export function mount() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ imports: [Sync], providers: [provideZonelessChangeDetection()] });
  const fixture = TestBed.createComponent(Sync);
  fixture.detectChanges();
  return {
    host: fixture.nativeElement as HTMLElement,
    store,
    settle: async () => { await fixture.whenStable(); },
    unmount: () => { try { fixture.destroy(); } catch { /* already gone */ } },
  };
}
