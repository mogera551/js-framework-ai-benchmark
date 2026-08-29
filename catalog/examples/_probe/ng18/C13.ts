// Is an effect torn down with the component that made it?
import { Component, effect, signal } from '@angular/core';

const runsAfterDestroy = { count: 0 };
export const seenAfterDestroy = runsAfterDestroy;

@Component({
  selector: 'aoi-c13',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Candidate {
  private readonly n = signal(0);
  protected readonly out = signal('');
  private alive = true;

  private readonly watch = effect(() => {
    this.n();
    if (!this.alive) runsAfterDestroy.count += 1;
  });

  constructor() {
    setTimeout(() => {
      this.alive = false;
      this.n.set(1);
      setTimeout(() => this.out.set('after=' + runsAfterDestroy.count), 5);
    }, 0);
  }
}
