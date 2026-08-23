// VIOLATION 05 of n-prerender-runtime-mismatch (angular) — the read is done in ngOnInit, which runs before the first output is written.
// The class the output was given ahead of time stays on the element, and
// Angular adds the live one beside it rather than in place of it. The page ends
// up carrying both, which is neither answer, and nothing is said about it.
//
// class is the only carrier that does this in Angular: text, a title, a style
// and an attribute the client does not write are all reconciled to the client
// silently, and a different shape of markup is rebuilt. Measured in
// _probe/ng-hydration.test.ts before any of these were written.
import {
  Component, InjectionToken, Injectable, OnInit, computed, inject, linkedSignal, signal, untracked,
} from '@angular/core';
import { READ_ENV } from './_read-env';

/** The environment's answer, in a shape a class attribute can carry. */
function dashed(s: string): string {
  return s.replace(/ /g, '-');
}

// The selector is per-example. Every one of the twenty-eight declaring the
// same one makes Angular warn NG0912 - two components hashing to the same id -
// which is about this directory's layout and nothing to do with the norm, and
// which the behavior test would otherwise have counted as the framework saying
// something.
@Component({
  selector: 'aoi-v-05',
  standalone: true,
  template: `<span data-stamp="05" [class]="stamp()">fixed</span>`,
})
export class Stamp implements OnInit {
  private readonly read = inject(READ_ENV);
  protected readonly stamp = signal('');

  ngOnInit(): void {
    this.stamp.set(dashed(this.read()));
  }
}
