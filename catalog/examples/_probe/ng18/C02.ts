// May an effect write to a signal without being told it may?
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-c02',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Candidate {
  private readonly source = signal(0);
  private readonly written = signal('not written');
  protected readonly out = signal('');

  private readonly watch = effect(() => {
    const n = this.source();
    try {
      this.written.set('written at ' + n);
    } catch (e) {
      this.written.set('refused: ' + (e as Error).message.slice(0, 40));
    }
  });

  constructor() {
    setTimeout(() => this.out.set(this.written()), 5);
  }
}
