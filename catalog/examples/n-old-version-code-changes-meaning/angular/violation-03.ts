// VIOLATION 03 of n-old-version-code-changes-meaning (angular) — an effect
// against afterNextRender.
//
// Angular 18 ran afterNextRender first and the effect after it. Angular 20 runs
// effects as part of change detection, which is before the render callbacks, so
// the two swap places. Code that arranged for one to see what the other had
// done now sees it the other way round, and nothing is said.
import { Component, Injector, afterNextRender, effect, inject, signal } from '@angular/core';

@Component({
  selector: 'aoi-ng-old-v03',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Panel {
  private readonly seen: string[] = [];
  protected readonly out = signal('');

  private readonly watch = effect(() => { this.seen.push('effect'); });
  private readonly after = afterNextRender(() => { this.seen.push('afterNextRender'); }, {
    injector: inject(Injector),
  });

  constructor() {
    setTimeout(() => this.out.set(this.seen.join('>')), 5);
  }
}
