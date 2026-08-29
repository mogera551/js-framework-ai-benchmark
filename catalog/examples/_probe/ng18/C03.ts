// In what order do an effect and afterNextRender run?
import { Component, Injector, afterNextRender, effect, inject, signal } from '@angular/core';

@Component({
  selector: 'aoi-c03',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Candidate {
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
