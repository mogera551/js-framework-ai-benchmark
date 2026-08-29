// VIOLATION 04 of n-old-version-code-changes-meaning (angular) — an effect that
// reads a signal it also writes.
//
// In Angular 18 the write was refused, so the effect ran once and the value
// stayed where it started. In Angular 20 the write is allowed, so the effect
// re-runs on its own output until the condition stops holding. The same source
// goes from doing nothing to running a loop to completion.
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-ng-old-v04',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Panel {
  private readonly n = signal(0);
  protected readonly out = signal('');
  private runs = 0;

  private readonly watch = effect(() => {
    this.runs += 1;
    const was = this.n();
    if (was < 3) {
      try {
        this.n.set(was + 1);
      } catch {
        // In Angular 18 this is where control arrives, on the first run.
      }
    }
  });

  constructor() {
    setTimeout(() => this.out.set('runs=' + this.runs + ',n=' + this.n()), 20);
  }
}
