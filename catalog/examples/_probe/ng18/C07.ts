// An effect that reads a signal it also writes.
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-c07',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Candidate {
  private readonly n = signal(0);
  protected readonly out = signal('');
  private runs = 0;

  private readonly watch = effect(() => {
    this.runs += 1;
    const was = this.n();
    if (was < 3) {
      try {
        this.n.set(was + 1);
      } catch (e) {
        this.out.set('refused: ' + (e as Error).message.slice(0, 40));
      }
    }
  });

  constructor() {
    setTimeout(() => {
      if (!this.out()) this.out.set('runs=' + this.runs + ',n=' + this.n());
    }, 20);
  }
}
