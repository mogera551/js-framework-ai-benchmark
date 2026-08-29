// The mounting shim for angular.
//
// Zoneless, and the just-in-time compiler rather than the ahead-of-time one:
// the component takes no inputs, so JIT is enough, and it keeps this shim free
// of the build-plugin arrangement the rest of the catalog needs.
import '@angular/compiler';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ShowRecords } from '../src/app/show-records';

export function mount() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  const fixture = TestBed.createComponent(ShowRecords);
  fixture.detectChanges();
  return {
    host: fixture.nativeElement as HTMLElement,
    settle: async () => { await fixture.whenStable(); },
    unmount: () => { try { fixture.destroy(); } catch { /* already gone */ } },
  };
}
