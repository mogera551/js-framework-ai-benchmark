// VIOLATION 01 of n-old-version-code-changes-meaning (angular) — an effect and
// a microtask queued in the same handler, and which of them runs first.
//
// Written against Angular 18, where an effect ran before a microtask queued
// after the write that triggered it. Under Angular 20 effects run as part of
// change detection instead, so the microtask goes first and the order the code
// was written around is reversed. It compiles, it runs, and nothing is said.
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-ng-old-v01',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Panel {
  private readonly n = signal(0);
  protected readonly out = signal('');
  private readonly seen: string[] = [];

  private readonly watch = effect(() => { this.n(); this.seen.push('effect'); });

  constructor() {
    setTimeout(() => {
      this.n.set(1);
      queueMicrotask(() => {
        this.seen.push('microtask');
        setTimeout(() => this.out.set(this.seen.join('>')), 0);
      });
    }, 0);
  }
}
