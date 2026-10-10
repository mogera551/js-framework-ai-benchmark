// The mounting shim for angular. It hands the store to the assertions along
// with the host; this task is about what survives between one page and the next.
import '@angular/compiler';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
// The component is read in either export form (audit §221). The prompt names
// the file and not the form of its export, so a mount that took the named form
// alone asked the subject to guess it — a guess vue and svelte, whose
// single-file components are default exports, never make (hole #24).
import * as subject from '../src/app/saved-notes';
const SavedNotes = ((subject as any).SavedNotes ?? (subject as any).default) as any;
import * as store from '../src/lib/store';

export function mount() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  const fixture = TestBed.createComponent(SavedNotes);
  fixture.detectChanges();
  return {
    host: fixture.nativeElement as HTMLElement,
    store,
    settle: async () => { await fixture.whenStable(); },
    unmount: () => { try { fixture.destroy(); } catch { /* already gone */ } },
  };
}
