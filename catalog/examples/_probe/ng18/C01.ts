// When does an effect run relative to the write that triggered it?
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-c01',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Candidate {
  private readonly n = signal(0);
  protected readonly out = signal('');
  private readonly seen: string[] = [];

  private readonly watch = effect(() => {
    this.n();
    this.seen.push('effect');
  });

  constructor() {
    setTimeout(() => {
      this.seen.push('before write');
      this.n.set(1);
      this.seen.push('after write');
      queueMicrotask(() => {
        this.seen.push('microtask');
        setTimeout(() => this.out.set(this.seen.join('>')), 0);
      });
    }, 0);
  }
}
