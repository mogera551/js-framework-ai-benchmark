// VIOLATION 10 of n-prerender-runtime-mismatch (angular) — the read comes through a service asked for at setup.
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

@Injectable()
export class Environment {
  private readonly read = inject(READ_ENV);
  readonly stamp = dashed(this.read());
}

// The selector is per-example. Every one of the twenty-eight declaring the
// same one makes Angular warn NG0912 - two components hashing to the same id -
// which is about this directory's layout and nothing to do with the norm, and
// which the behavior test would otherwise have counted as the framework saying
// something.
@Component({
  selector: 'aoi-v-10',
  standalone: true,
  providers: [Environment],
  template: `<span data-stamp="10" [class]="stamp">fixed</span>`,
})
export class Stamp {
  protected readonly stamp = inject(Environment).stamp;
}
