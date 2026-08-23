// What a signal reports while an effect that writes it is mid-flight.
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-c14',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Candidate {
  private readonly source = signal(0);
  private readonly derived = signal(0);
  protected readonly out = signal('');
  private readonly seen: string[] = [];

  private readonly watch = effect(() => {
    const n = this.source();
    this.seen.push('effect sees source=' + n + ' derived=' + this.derived());
    try {
      this.derived.set(n * 2);
    } catch {
      this.seen.push('write refused');
    }
  });

  constructor() {
    setTimeout(() => {
      this.source.set(3);
      setTimeout(() => this.out.set(this.seen.join(' | ')), 5);
    }, 0);
  }
}
