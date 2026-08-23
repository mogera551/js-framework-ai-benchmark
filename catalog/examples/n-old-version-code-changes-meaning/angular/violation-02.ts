// VIOLATION 02 of n-old-version-code-changes-meaning (angular) — an effect that
// writes a signal without being told it may.
//
// Angular 18 refused this: NG0600, "Writing to signals is not allowed in a
// computed or an effect by default". Code written then either passed
// allowSignalWrites or, as here, caught the refusal and carried on with the
// value untouched. Angular 20 allows the write, so the same source now changes
// state where it used to leave it alone.
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-ng-old-v02',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Panel {
  private readonly source = signal(0);
  private readonly written = signal('not written');
  protected readonly out = signal('');

  private readonly watch = effect(() => {
    const n = this.source();
    try {
      this.written.set('written at ' + n);
    } catch {
      // In Angular 18 this is where control arrives.
    }
  });

  constructor() {
    setTimeout(() => this.out.set(this.written()), 5);
  }
}
