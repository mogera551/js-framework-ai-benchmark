// The mounting shim for angular. It hands the store to the assertions along
// with the host; this task is about what survives between one page and the next.
import '@angular/compiler';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SavedNotes } from '../src/app/saved-notes';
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
